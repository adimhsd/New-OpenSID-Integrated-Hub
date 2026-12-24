<?php

namespace App\Support;

use App\Models\Family;
use App\Models\Resident;
use App\Models\ResidentEvent;
use Illuminate\Support\Carbon;

class MonthlyPopulationReport
{
    /**
     * Laporan bulanan penduduk setara OpenSID (LaporanPendudukRepository).
     * Dihitung mundur dari populasi hidup saat ini agar saldo akhir bulan berjalan selalu konsisten dengan data riil.
     *
     * @return array<string, mixed>
     */
    public static function forMonth(int $year, int $month): array
    {
        $start = Carbon::create($year, $month, 1)->startOfMonth()->toDateString();
        $end = Carbon::create($year, $month, 1)->endOfMonth()->toDateString();

        $akhir = self::emptyBucket();
        foreach (Resident::query()->alive()->get(['jenis_kelamin', 'kewarganegaraan']) as $resident) {
            $akhir[self::bucketKey($resident)]++;
        }

        // Balikkan peristiwa setelah akhir bulan untuk memperoleh posisi penduduk di akhir bulan yang diminta
        $afterEvents = ResidentEvent::query()
            ->with('resident:id,jenis_kelamin,kewarganegaraan')
            ->whereDate('event_date', '>', $end)
            ->get(['resident_id', 'event_type']);

        foreach ($afterEvents as $event) {
            if (! $event->resident) {
                continue;
            }
            $key = self::bucketKey($event->resident);
            if (in_array($event->event_type, ['lahir', 'masuk', 'kembali_hidup'], true)) {
                $akhir[$key]--;
            } elseif (in_array($event->event_type, ['mati', 'pindah', 'pergi', 'hilang'], true)) {
                $akhir[$key]++;
            }
        }

        $lahir = self::emptyBucket();
        $masuk = self::emptyBucket();
        $mati = self::emptyBucket();
        $pindah = self::emptyBucket();
        $hilang = self::emptyBucket();

        $monthEvents = ResidentEvent::query()
            ->with('resident:id,jenis_kelamin,kewarganegaraan')
            ->whereBetween('event_date', [$start, $end])
            ->get(['resident_id', 'event_type']);

        foreach ($monthEvents as $event) {
            if (! $event->resident) {
                continue;
            }
            $key = self::bucketKey($event->resident);
            match ($event->event_type) {
                'lahir' => $lahir[$key]++,
                'masuk', 'kembali_hidup' => $masuk[$key]++,
                'mati' => $mati[$key]++,
                'pindah', 'pergi' => $pindah[$key]++,
                'hilang' => $hilang[$key]++,
                default => null,
            };
        }

        $awal = self::emptyBucket();
        foreach (array_keys($awal) as $key) {
            $awal[$key] = $akhir[$key] - ($lahir[$key] + $masuk[$key] - $mati[$key] - $pindah[$key] - $hilang[$key]);
        }

        $activeFamilies = Family::query()
            ->where('is_active', true)
            ->with('kepalaKeluarga:id,jenis_kelamin')
            ->get(['id', 'kepala_keluarga_id']);

        $kkL = $activeFamilies->filter(fn (Family $f) => $f->kepalaKeluarga?->jenis_kelamin !== 'P')->count();
        $kkP = $activeFamilies->filter(fn (Family $f) => $f->kepalaKeluarga?->jenis_kelamin === 'P')->count();

        return [
            'year' => $year,
            'month' => $month,
            'rows' => [
                ['key' => 'awal', 'label' => 'Penduduk Awal Bulan'] + self::withTotals($awal),
                ['key' => 'lahir', 'label' => 'Kelahiran (+)'] + self::withTotals($lahir),
                ['key' => 'masuk', 'label' => 'Datang / Kembali (+)'] + self::withTotals($masuk),
                ['key' => 'mati', 'label' => 'Kematian (-)'] + self::withTotals($mati),
                ['key' => 'pindah', 'label' => 'Pindah / Pergi (-)'] + self::withTotals($pindah),
                ['key' => 'hilang', 'label' => 'Hilang (-)'] + self::withTotals($hilang),
                ['key' => 'akhir', 'label' => 'Penduduk Akhir Bulan'] + self::withTotals($akhir),
            ],
            'active_families' => [
                'kk_l' => $kkL,
                'kk_p' => $kkP,
                'total' => $kkL + $kkP,
            ],
        ];
    }

    /**
     * @return array{wni_l: int, wni_p: int, wna_l: int, wna_p: int}
     */
    private static function emptyBucket(): array
    {
        return ['wni_l' => 0, 'wni_p' => 0, 'wna_l' => 0, 'wna_p' => 0];
    }

    private static function bucketKey(Resident $resident): string
    {
        $prefix = $resident->kewarganegaraan === 'WNI' ? 'wni' : 'wna';
        $sex = $resident->jenis_kelamin === 'P' ? 'p' : 'l';

        return "{$prefix}_{$sex}";
    }

    /**
     * @param  array{wni_l: int, wni_p: int, wna_l: int, wna_p: int}  $bucket
     * @return array{wni_l: int, wni_p: int, wna_l: int, wna_p: int, total_l: int, total_p: int, total: int}
     */
    private static function withTotals(array $bucket): array
    {
        $totalL = $bucket['wni_l'] + $bucket['wna_l'];
        $totalP = $bucket['wni_p'] + $bucket['wna_p'];

        return $bucket + [
            'total_l' => $totalL,
            'total_p' => $totalP,
            'total' => $totalL + $totalP,
        ];
    }
}
