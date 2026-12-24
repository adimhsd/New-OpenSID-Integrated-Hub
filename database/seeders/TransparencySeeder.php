<?php

namespace Database\Seeders;

use App\Models\AidProgram;
use App\Models\BudgetItem;
use App\Models\CommunityGroup;
use App\Models\DevelopmentProject;
use App\Models\Dusun;
use App\Models\Family;
use App\Models\Household;
use App\Models\Resident;
use Illuminate\Database\Seeder;

class TransparencySeeder extends Seeder
{
    public function run(): void
    {
        $year = (int) now()->year;

        $budget = [
            ['pendapatan', '4.1', 'Pendapatan Asli Desa', 85_000_000, 62_500_000],
            ['pendapatan', '4.2', 'Dana Desa', 980_000_000, 784_000_000],
            ['pendapatan', '4.3', 'Alokasi Dana Desa', 420_000_000, 315_000_000],
            ['pendapatan', '4.4', 'Bagi Hasil Pajak & Retribusi', 45_000_000, 30_000_000],
            ['belanja', '5.1', 'Bidang Penyelenggaraan Pemerintahan Desa', 510_000_000, 402_000_000],
            ['belanja', '5.2', 'Bidang Pelaksanaan Pembangunan Desa', 720_000_000, 468_000_000],
            ['belanja', '5.3', 'Bidang Pembinaan Kemasyarakatan', 95_000_000, 61_000_000],
            ['belanja', '5.4', 'Bidang Pemberdayaan Masyarakat', 140_000_000, 88_000_000],
            ['belanja', '5.5', 'Bidang Penanggulangan Bencana & Mendesak', 95_000_000, 45_000_000],
            ['pembiayaan_masuk', '6.1', 'SILPA Tahun Sebelumnya', 50_000_000, 50_000_000],
            ['pembiayaan_keluar', '6.2', 'Penyertaan Modal BUMDes', 20_000_000, 20_000_000],
        ];
        foreach ($budget as [$type, $code, $name, $amount, $real]) {
            BudgetItem::query()->updateOrCreate(
                ['year' => $year, 'code' => $code],
                ['type' => $type, 'name' => $name, 'budget' => $amount, 'realization' => $real],
            );
        }

        $dusuns = Dusun::query()->orderBy('urut')->pluck('id')->all();
        $projects = [
            ['Pengaspalan Jalan Lingkungan RW 01', 'Hotmix jalan lingkungan sepanjang 450 m untuk akses warga dan hasil tani.', 'Dana Desa (DD)', 285_000_000, '450 m x 3 m', 100, -6.9168, 108.4839],
            ['Pembangunan Drainase Dusun Pahing', 'Saluran drainase beton untuk mencegah genangan saat musim hujan.', 'Alokasi Dana Desa (ADD)', 120_000_000, '300 m', 65, -6.9189, 108.4867],
            ['Rehabilitasi Posyandu Melati', 'Perbaikan atap, lantai, dan pengecatan gedung posyandu.', 'Bantuan Keuangan Kabupaten', 75_000_000, '1 unit', 30, -6.9160, 108.4872],
        ];
        foreach ($projects as $i => [$name, $desc, $source, $amount, $volume, $progress, $lat, $lng]) {
            DevelopmentProject::query()->updateOrCreate(
                ['name' => $name, 'year' => $year],
                [
                    'description' => $desc,
                    'dusun_id' => $dusuns[$i] ?? null,
                    'location' => 'Desa Babakanmulya',
                    'budget_source' => $source,
                    'budget' => $amount,
                    'volume' => $volume,
                    'implementer' => 'TPK Desa Babakanmulya',
                    'start_date' => now()->startOfYear()->addMonths(2 + $i)->toDateString(),
                    'progress' => $progress,
                    'latitude' => $lat,
                    'longitude' => $lng,
                    'is_published' => true,
                ],
            );
        }

        $programs = [
            ['BLT Dana Desa', 'keluarga', 'Dana Desa', Family::query()->where('is_active', true)->limit(3)->pluck('id')],
            ['Program Keluarga Harapan (PKH)', 'rtm', 'APBN (Pusat)', Household::query()->limit(2)->pluck('id')],
            ['Bantuan Beasiswa Pelajar', 'penduduk', 'APBD Kabupaten', Resident::query()->alive()->where('pekerjaan', 'PELAJAR/MAHASISWA')->limit(3)->pluck('id')],
            ['Bantuan Alsintan Kelompok Tani', 'kelompok', 'APBD Provinsi', CommunityGroup::query()->where('kategori', 'Kelompok Tani')->pluck('id')],
        ];
        foreach ($programs as [$name, $target, $source, $ids]) {
            $program = AidProgram::query()->updateOrCreate(
                ['name' => $name],
                ['target_type' => $target, 'source' => $source, 'start_date' => now()->startOfYear()->toDateString(), 'is_active' => true],
            );
            foreach ($ids as $id) {
                $program->recipients()->firstOrCreate(['recipient_id' => $id]);
            }
        }
    }
}
