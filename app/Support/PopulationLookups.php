<?php

namespace App\Support;

class PopulationLookups
{
    public const GENDERS = [
        'L' => 'Laki-laki',
        'P' => 'Perempuan',
    ];

    public const RELIGIONS = [
        'ISLAM',
        'KRISTEN',
        'KATHOLIK',
        'HINDU',
        'BUDHA',
        'KHONGHUCU',
        'LAINNYA',
    ];

    public const EDUCATIONS = [
        'TIDAK/BELUM SEKOLAH',
        'BELUM TAMAT SD/SEDERAJAT',
        'TAMAT SD/SEDERAJAT',
        'SLTP/SEDERAJAT',
        'SLTA/SEDERAJAT',
        'DIPLOMA I/II',
        'AKADEMI/DIPLOMA III/S. MUDA',
        'DIPLOMA IV/STRATA I',
        'STRATA II',
        'STRATA III',
    ];

    public const OCCUPATIONS = [
        'BELUM/TIDAK BEKERJA',
        'MENGURUS RUMAH TANGGA',
        'PELAJAR/MAHASISWA',
        'PENSIUNAN',
        'PEGAWAI NEGERI SIPIL',
        'TNI/POLRI',
        'PETANI/PEKEBUN',
        'PETERNAK',
        'BURUH TANI/PERKEBUNAN',
        'BURUH HARIAN LEPAS',
        'PEDAGANG',
        'WIRASWASTA',
        'KARYAWAN SWASTA',
        'KARYAWAN HONORER',
        'GURU',
        'BIDAN/PERAWAT/NAKES',
        'PERANGKAT DESA',
        'SOPIR/TRANSPORTASI',
        'TUKANG/PENGRAJIN',
        'LAINNYA',
    ];

    public const MARITAL_STATUSES = [
        'BELUM KAWIN',
        'KAWIN',
        'CERAI HIDUP',
        'CERAI MATI',
    ];

    public const BLOOD_TYPES = ['A', 'B', 'AB', 'O', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'TIDAK TAHU'];

    public const CITIZENSHIPS = ['WNI', 'WNA'];

    public const SOCIAL_CLASSES = ['Sangat Miskin', 'Miskin', 'Hampir Miskin', 'Menengah', 'Mampu'];

    public const RESIDENT_TYPES = [
        'tetap' => 'Penduduk Tetap',
        'tidak_tetap' => 'Penduduk Tidak Tetap',
    ];

    public const STATUS_DASAR = [
        'hidup' => 'Hidup (Aktif)',
        'mati' => 'Mati',
        'pindah' => 'Pindah Keluar',
        'hilang' => 'Hilang',
        'pergi' => 'Tidak Tetap Pergi',
        'tidak_valid' => 'Tidak Valid',
    ];

    public const SHDK = [
        'kepala_keluarga' => 'Kepala Keluarga',
        'suami' => 'Suami',
        'istri' => 'Istri',
        'anak' => 'Anak',
        'menantu' => 'Menantu',
        'cucu' => 'Cucu',
        'orangtua' => 'Orang Tua',
        'mertua' => 'Mertua',
        'famili_lain' => 'Famili Lain',
        'pembantu' => 'Pembantu',
        'lainnya' => 'Lainnya',
    ];

    public const RTM_RELATIONS = [
        'kepala_rumah_tangga' => 'Kepala Rumah Tangga',
        'anggota' => 'Anggota',
    ];

    public const GROUP_CATEGORIES = [
        'Kelompok Tani',
        'PKK',
        'Karang Taruna',
        'Posyandu',
        'Lembaga Adat',
        'Keagamaan',
        'Lainnya',
    ];

    public const EVENT_TYPES = [
        'lahir' => 'Baru Lahir',
        'masuk' => 'Pindah Masuk',
        'mati' => 'Meninggal Dunia',
        'pindah' => 'Pindah Keluar',
        'hilang' => 'Hilang',
        'pergi' => 'Tidak Tetap Pergi',
        'pecah_kk' => 'Pecah KK',
        'kembali_hidup' => 'Kembali Hidup / Datang',
    ];

    public const DEATH_CAUSES = [
        'Sakit biasa / tua',
        'Wabah Penyakit',
        'Kecelakaan',
        'Kriminalitas',
        'Lainnya',
    ];

    public static function shdkPriority(string $shdk): int
    {
        return match ($shdk) {
            'kepala_keluarga' => 1,
            'suami' => 2,
            'istri' => 3,
            'anak' => 4,
            'menantu' => 5,
            'cucu' => 6,
            'orangtua' => 7,
            'mertua' => 8,
            'famili_lain' => 9,
            'pembantu' => 10,
            default => 11,
        };
    }

    /**
     * @param  array<string, string>  $map
     * @return list<array{value: string, label: string}>
     */
    private static function toOptions(array $map): array
    {
        $out = [];
        foreach ($map as $value => $label) {
            $out[] = ['value' => $value, 'label' => $label];
        }

        return $out;
    }

    /**
     * @return array<string, mixed>
     */
    public static function allForFrontend(): array
    {
        return [
            'genders' => self::toOptions(self::GENDERS),
            'religions' => self::RELIGIONS,
            'educations' => self::EDUCATIONS,
            'occupations' => self::OCCUPATIONS,
            'marital_statuses' => self::MARITAL_STATUSES,
            'blood_types' => self::BLOOD_TYPES,
            'citizenships' => self::CITIZENSHIPS,
            'social_classes' => self::SOCIAL_CLASSES,
            'resident_types' => self::toOptions(self::RESIDENT_TYPES),
            'status_dasar' => self::toOptions(self::STATUS_DASAR),
            'shdk' => self::toOptions(self::SHDK),
            'rtm_relations' => self::toOptions(self::RTM_RELATIONS),
            'group_categories' => self::GROUP_CATEGORIES,
            'event_types' => self::toOptions(self::EVENT_TYPES),
            'death_causes' => self::DEATH_CAUSES,
        ];
    }
}
