<?php

namespace App\Services;

use App\Models\Letter;
use App\Models\User;
use App\Models\VillageOfficial;
use App\Models\VillageProfile;
use App\Support\PopulationLookups;
use Barryvdh\DomPDF\Facade\Pdf;
use chillerlan\QRCode\Output\QROutputInterface;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\Response;

class LetterService
{
    private const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

    /**
     * Nilai [kode_isian] untuk surat: data penduduk, desa, nomor, dan isian tambahan format surat.
     *
     * @return array<string, string>
     */
    public function placeholders(Letter $letter): array
    {
        $letter->loadMissing(['resident.rt.rw.dusun', 'resident.family']);
        $r = $letter->resident;
        $v = VillageProfile::current();
        $date = $letter->issued_at ?? now();

        $values = [
            'nama' => $r->nama,
            'nik' => $r->nik,
            'no_kk' => $r->family?->no_kk ?? '-',
            'tempat_lahir' => $r->tempat_lahir,
            'tanggal_lahir' => $this->dateId($r->tanggal_lahir),
            'umur' => (string) $r->age,
            'jenis_kelamin' => PopulationLookups::GENDERS[$r->jenis_kelamin] ?? $r->jenis_kelamin,
            'agama' => $r->agama,
            'pekerjaan' => $r->pekerjaan,
            'pendidikan' => $r->pendidikan,
            'status_kawin' => $r->status_kawin,
            'kewarganegaraan' => $r->kewarganegaraan,
            'alamat' => $r->alamat ?? $r->family?->alamat ?? '-',
            'rt' => $r->rt?->nomor ?? '-',
            'rw' => $r->rt?->rw?->nomor ?? '-',
            'dusun' => $r->rt?->rw?->dusun?->nama ?? '-',
            'keperluan' => $letter->purpose,
            'nomor_surat' => $letter->number ?? '(belum bernomor)',
            'tanggal_surat' => $this->dateId($date),
            'nama_surat' => $letter->type->name,
            'sebutan_desa' => $v->sebutan_desa,
            'nama_desa' => $v->nama_desa,
            'nama_kecamatan' => $v->nama_kecamatan,
            'nama_kabupaten' => $v->nama_kabupaten,
            'nama_provinsi' => $v->nama_provinsi,
            'sebutan_kepala_desa' => $v->sebutan_kepala_desa,
        ];

        foreach ($letter->type->extra_fields ?? [] as $field) {
            $values[$field['key']] = (string) ($letter->form_data[$field['key']] ?? '-');
        }

        return array_map(fn ($value) => (string) $value, $values);
    }

    /**
     * Ganti [kode_isian] pada template. Nilai di-escape; template HTML berasal dari admin tepercaya.
     */
    public function renderBody(Letter $letter): string
    {
        $map = [];
        foreach ($this->placeholders($letter) as $key => $value) {
            $map["[{$key}]"] = e($value);
        }

        return strtr($letter->type->template, $map);
    }

    /**
     * Terbitkan surat: nomor urut per tahun (anti-duplikat), token QR, dan snapshot penandatangan.
     */
    public function issue(Letter $letter, VillageOfficial $signer, User $user): Letter
    {
        if ($letter->status === 'selesai' || $letter->status === 'ditolak') {
            throw new InvalidArgumentException('Surat ini sudah diproses.');
        }
        if (! $signer->is_active || ! in_array($signer->signing_role, ['kades', 'sekdes_an', 'ub'], true)) {
            throw new InvalidArgumentException('Pejabat tidak memiliki kewenangan menandatangani surat.');
        }

        return DB::transaction(function () use ($letter, $signer, $user) {
            $now = now();
            $year = (int) $now->year;
            // lockForUpdate mencegah dua operator mengambil nomor yang sama (MySQL); unique index jadi pengaman terakhir
            $seq = (int) Letter::query()->where('number_year', $year)->lockForUpdate()->max('number_seq') + 1;
            $kodeDesa = VillageProfile::current()->kode_desa ?: 'DS';

            $letter->forceFill([
                'status' => 'selesai',
                'number_year' => $year,
                'number_seq' => $seq,
                'number' => sprintf('%s/%03d/%s/%s/%d', $letter->type->classification_code, $seq, $kodeDesa, self::ROMAN_MONTHS[$now->month - 1], $year),
                'signer_official_id' => $signer->id,
                'signer_snapshot' => $this->signerSnapshot($signer),
                'verification_token' => Str::random(40),
                'verified_at' => $letter->verified_at ?? $now,
                'issued_at' => $now,
                'processed_by' => $user->id,
            ])->save();

            return $letter;
        });
    }

    /**
     * Blok tanda tangan sesuai hierarki OpenSID: Kades langsung, a.n. (Sekdes), atau u.b. (pejabat lain).
     *
     * @return array{mode: string, lines: array<int, string>, name: string, nip: string|null}
     */
    public function signerSnapshot(VillageOfficial $signer): array
    {
        $v = VillageProfile::current();
        $head = "{$v->sebutan_kepala_desa} {$v->nama_desa}";

        $lines = match ($signer->signing_role) {
            'kades' => [$head],
            'sekdes_an' => ["a.n. {$head}", $signer->jabatan],
            default => ["a.n. {$head}", 'Sekretaris Desa', 'u.b.', $signer->jabatan],
        };

        return ['mode' => $signer->signing_role, 'lines' => $lines, 'name' => $signer->name, 'nip' => $signer->nip];
    }

    public function pdf(Letter $letter, bool $download = false): Response
    {
        $letter->loadMissing(['type', 'resident']);
        $village = VillageProfile::current();
        $verifyUrl = $letter->verification_token ? route('letters.verify', $letter->verification_token) : null;

        $logo = null;
        if ($village->logo_path && Storage::disk('public_uploads')->exists($village->logo_path)) {
            $disk = Storage::disk('public_uploads');
            $logo = 'data:'.$disk->mimeType($village->logo_path).';base64,'.base64_encode($disk->get($village->logo_path));
        }

        $pdf = Pdf::loadView('pdf.letter', [
            'letter' => $letter,
            'village' => $village,
            'body' => $this->renderBody($letter),
            'logo' => $logo,
            'verifyUrl' => $verifyUrl,
            'qr' => $verifyUrl ? (new QRCode(new QROptions(['outputType' => QROutputInterface::GDIMAGE_PNG, 'scale' => 4, 'outputBase64' => true])))->render($verifyUrl) : null,
            'issuedDate' => $this->dateId($letter->issued_at ?? now()),
        ])->setPaper('a4');

        $filename = Str::slug(($letter->number ?? 'draft-'.$letter->id).'-'.$letter->type->name).'.pdf';

        return $download ? $pdf->download($filename) : $pdf->stream($filename);
    }

    public static function maskName(string $name): string
    {
        return collect(preg_split('/\s+/', trim($name)))
            ->map(fn ($w) => mb_substr($w, 0, 2).str_repeat('*', max(0, mb_strlen($w) - 2)))
            ->implode(' ');
    }

    public static function maskNik(string $nik): string
    {
        return strlen($nik) > 8 ? substr($nik, 0, 6).str_repeat('*', strlen($nik) - 8).substr($nik, -2) : str_repeat('*', strlen($nik));
    }

    private function dateId(?Carbon $date): string
    {
        return $date ? $date->locale('id')->translatedFormat('j F Y') : '-';
    }
}
