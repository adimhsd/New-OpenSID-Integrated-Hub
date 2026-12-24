<?php

namespace Database\Seeders;

use App\Models\Letter;
use App\Models\LetterType;
use App\Models\Resident;
use App\Models\User;
use App\Models\VillageOfficial;
use App\Services\LetterService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class LetterServiceSeeder extends Seeder
{
    /**
     * Definisi 4 format surat dasar yang dipakai bersama seeder demo dan produksi.
     *
     * @return list<array<string, mixed>>
     */
    public static function defaultTypes(): array
    {
        $identity = <<<'HTML'
<p>Yang bertanda tangan di bawah ini [sebutan_kepala_desa] [nama_desa], Kecamatan [nama_kecamatan], Kabupaten [nama_kabupaten], dengan ini menerangkan bahwa:</p>
<table>
<tr><td width="170">Nama</td><td>:</td><td><strong>[nama]</strong></td></tr>
<tr><td>NIK</td><td>:</td><td>[nik]</td></tr>
<tr><td>Nomor KK</td><td>:</td><td>[no_kk]</td></tr>
<tr><td>Tempat, Tanggal Lahir</td><td>:</td><td>[tempat_lahir], [tanggal_lahir]</td></tr>
<tr><td>Jenis Kelamin</td><td>:</td><td>[jenis_kelamin]</td></tr>
<tr><td>Agama</td><td>:</td><td>[agama]</td></tr>
<tr><td>Status Perkawinan</td><td>:</td><td>[status_kawin]</td></tr>
<tr><td>Pekerjaan</td><td>:</td><td>[pekerjaan]</td></tr>
<tr><td>Kewarganegaraan</td><td>:</td><td>[kewarganegaraan]</td></tr>
<tr><td>Alamat</td><td>:</td><td>[alamat] RT [rt] RW [rw], [dusun]</td></tr>
</table>
HTML;
        $closing = '<p>Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>';

        return [
            [
                'name' => 'Surat Keterangan Domisili',
                'classification_code' => '470',
                'template' => $identity.'<p>Orang tersebut di atas benar-benar penduduk yang berdomisili di [sebutan_desa] [nama_desa]. Surat keterangan ini dibuat untuk keperluan: <strong>[keperluan]</strong>.</p>'.$closing,
                'extra_fields' => [],
                'requirements' => "Fotokopi KTP\nFotokopi Kartu Keluarga",
            ],
            [
                'name' => 'Surat Keterangan Usaha',
                'classification_code' => '503',
                'template' => $identity.'<p>Orang tersebut di atas benar-benar memiliki usaha <strong>[nama_usaha]</strong> yang bergerak di bidang [jenis_usaha], berlokasi di [lokasi_usaha]. Surat keterangan ini dibuat untuk keperluan: <strong>[keperluan]</strong>.</p>'.$closing,
                'extra_fields' => [
                    ['key' => 'nama_usaha', 'label' => 'Nama Usaha', 'required' => true],
                    ['key' => 'jenis_usaha', 'label' => 'Jenis / Bidang Usaha', 'required' => true],
                    ['key' => 'lokasi_usaha', 'label' => 'Lokasi Usaha', 'required' => false],
                ],
                'requirements' => "Fotokopi KTP\nFoto tempat usaha",
            ],
            [
                'name' => 'Surat Keterangan Tidak Mampu',
                'classification_code' => '400',
                'template' => $identity.'<p>Berdasarkan data yang ada pada kami, orang tersebut di atas termasuk keluarga kurang mampu di [sebutan_desa] [nama_desa]. Surat keterangan ini dibuat untuk keperluan: <strong>[keperluan]</strong>.</p>'.$closing,
                'extra_fields' => [],
                'requirements' => "Fotokopi KTP\nFotokopi Kartu Keluarga\nSurat pengantar RT/RW",
            ],
            [
                'name' => 'Surat Pengantar SKCK',
                'classification_code' => '331',
                'template' => $identity.'<p>Orang tersebut di atas sepanjang pengetahuan kami berkelakuan baik dan tidak pernah tersangkut perkara pidana. Surat pengantar ini diberikan untuk keperluan pembuatan SKCK: <strong>[keperluan]</strong>.</p>'.$closing,
                'extra_fields' => [],
                'requirements' => "Fotokopi KTP\nFotokopi Kartu Keluarga\nPas foto 4x6",
            ],
        ];
    }

    public function run(): void
    {
        foreach (self::defaultTypes() as $t) {
            LetterType::query()->updateOrCreate(['slug' => Str::slug($t['name'])], $t + ['is_mandiri_enabled' => true, 'is_active' => true]);
        }

        // PIN demo Layanan Mandiri (hanya lokal): NIK 3208101204780001 / PIN 123456
        $resident = Resident::query()->where('nik', '3208101204780001')->first();
        if (! $resident) {
            return;
        }
        $resident->forceFill(['mandiri_pin' => Hash::make('123456')])->save();

        $domisili = LetterType::query()->where('slug', 'surat-keterangan-domisili')->first();
        $usaha = LetterType::query()->where('slug', 'surat-keterangan-usaha')->first();

        if (! Letter::query()->exists()) {
            $issued = Letter::query()->create([
                'letter_type_id' => $domisili->id,
                'resident_id' => $resident->id,
                'source' => 'admin',
                'status' => 'diverifikasi',
                'purpose' => 'Persyaratan administrasi bank',
            ]);
            $signer = VillageOfficial::query()->where('signing_role', 'kades')->first();
            $admin = User::query()->where('username', 'admindesa')->first();
            if ($signer && $admin) {
                app(LetterService::class)->issue($issued, $signer, $admin);
            }

            Letter::query()->create([
                'letter_type_id' => $usaha->id,
                'resident_id' => $resident->id,
                'source' => 'mandiri',
                'status' => 'diajukan',
                'purpose' => 'Pengajuan KUR',
                'form_data' => ['nama_usaha' => 'Warung Berkah', 'jenis_usaha' => 'Perdagangan sembako', 'lokasi_usaha' => 'Dusun Manis'],
            ]);
        }
    }
}
