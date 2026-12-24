<?php

namespace App\Support;

use App\Models\Resident;
use App\Models\Rt;
use Illuminate\Support\Carbon;

class DemographicStatistics
{
    public const CATEGORIES = [
        'umur' => 'Kelompok Umur',
        'jenis_kelamin' => 'Jenis Kelamin',
        'pendidikan' => 'Pendidikan dalam KK',
        'pekerjaan' => 'Pekerjaan',
        'agama' => 'Agama',
        'status_kawin' => 'Status Perkawinan',
        'golongan_darah' => 'Golongan Darah',
        'dusun' => 'Wilayah Dusun',
        'dpt' => 'Calon Pemilih (DPT)',
    ];

    /**
     * Hitung seluruh statistik penduduk hidup dalam satu kali baca data.
     * shortcut: memuat semua penduduk hidup ke memori (cukup s.d. ±50 ribu jiwa), pindah ke GROUP BY SQL bila desa jauh lebih besar.
     *
     * @return array<int, array{key: string, title: string, rows: array<int, array{label: string, male: int, female: int, total: int}>}>
     */
    public static function all(?Carbon $today = null): array
    {
        $today ??= Carbon::today();

        $dusunByRt = Rt::query()->with('rw.dusun:id,nama')->get()
            ->mapWithKeys(fn (Rt $rt) => [$rt->id => $rt->rw?->dusun?->nama ?? 'Tanpa Dusun'])
            ->all();

        $ageLabels = [];
        for ($start = 0; $start < 75; $start += 5) {
            $ageLabels[] = sprintf('%d–%d tahun', $start, $start + 4);
        }
        $ageLabels[] = '75 tahun ke atas';

        $buckets = [
            'umur' => self::seed($ageLabels),
            'jenis_kelamin' => self::seed(array_values(PopulationLookups::GENDERS)),
            'pendidikan' => self::seed(PopulationLookups::EDUCATIONS),
            'pekerjaan' => self::seed(PopulationLookups::OCCUPATIONS),
            'agama' => self::seed(PopulationLookups::RELIGIONS),
            'status_kawin' => self::seed(PopulationLookups::MARITAL_STATUSES),
            'golongan_darah' => self::seed(PopulationLookups::BLOOD_TYPES),
            'dusun' => self::seed(array_values(array_unique($dusunByRt))),
            'dpt' => self::seed(['Wajib Pilih', 'Belum Wajib Pilih']),
        ];

        $residents = Resident::query()->alive()
            ->get(['jenis_kelamin', 'tanggal_lahir', 'agama', 'pendidikan', 'pekerjaan', 'status_kawin', 'golongan_darah', 'kewarganegaraan', 'rt_id']);

        foreach ($residents as $r) {
            $sex = $r->jenis_kelamin === 'P' ? 'female' : 'male';
            $age = $r->tanggal_lahir ? (int) $r->tanggal_lahir->diffInYears($today) : 0;

            // Aturan wajib pilih OpenSID: WNI dan (umur >= 17 atau sudah/pernah kawin)
            $isVoter = $r->kewarganegaraan === 'WNI' && ($age >= 17 || $r->status_kawin !== 'BELUM KAWIN');

            $values = [
                'umur' => $ageLabels[min(intdiv($age, 5), 15)],
                'jenis_kelamin' => PopulationLookups::GENDERS[$r->jenis_kelamin] ?? $r->jenis_kelamin,
                'pendidikan' => $r->pendidikan,
                'pekerjaan' => $r->pekerjaan,
                'agama' => $r->agama,
                'status_kawin' => $r->status_kawin,
                'golongan_darah' => $r->golongan_darah,
                'dusun' => $dusunByRt[$r->rt_id] ?? 'Tanpa Dusun',
                'dpt' => $isVoter ? 'Wajib Pilih' : 'Belum Wajib Pilih',
            ];

            foreach ($values as $key => $label) {
                $label = (string) $label;
                $buckets[$key][$label] ??= ['label' => $label, 'male' => 0, 'female' => 0, 'total' => 0];
                $buckets[$key][$label][$sex]++;
                $buckets[$key][$label]['total']++;
            }
        }

        $result = [];
        foreach (self::CATEGORIES as $key => $title) {
            $result[] = ['key' => $key, 'title' => $title, 'rows' => array_values($buckets[$key])];
        }

        return $result;
    }

    /**
     * @param  array<int, string>  $labels
     * @return array<string, array{label: string, male: int, female: int, total: int}>
     */
    private static function seed(array $labels): array
    {
        $rows = [];
        foreach ($labels as $label) {
            $rows[$label] = ['label' => $label, 'male' => 0, 'female' => 0, 'total' => 0];
        }

        return $rows;
    }
}
