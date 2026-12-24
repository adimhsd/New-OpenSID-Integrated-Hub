<?php

namespace Database\Seeders;

use App\Models\CommunityGroup;
use App\Models\CommunityGroupMember;
use App\Models\Dusun;
use App\Models\Family;
use App\Models\Household;
use App\Models\Resident;
use App\Models\ResidentEvent;
use App\Models\Rt;
use App\Models\User;
use App\Services\PopulationMutationService;
use Illuminate\Database\Seeder;

class PopulationSidSeeder extends Seeder
{
    public function run(): void
    {
        $mutation = app(PopulationMutationService::class);
        $adminId = User::query()->where('username', 'admindesa')->value('id');

        $rtByDusun = [];
        foreach (Dusun::query()->with('rws.rts')->orderBy('urut')->get() as $dusun) {
            $firstRt = $dusun->rws->first()?->rts->first();
            if ($firstRt) {
                $rtByDusun[$dusun->nama] = $firstRt;
            }
        }
        $fallbackRt = Rt::query()->first();

        $familiesSeed = [
            [
                'no_kk' => '3208100101200001',
                'dusun' => 'Dusun Manis',
                'alamat' => 'Jl. Raya Babakanmulya RT 001/RW 001',
                'kelas_sosial' => 'Menengah',
                'members' => [
                    ['nik' => '3208101204780001', 'nama' => 'Dedi Kurniawan', 'shdk' => 'kepala_keluarga', 'jk' => 'L', 'tmp' => 'Kuningan', 'tgl' => '1978-04-12', 'pend' => 'SLTA/SEDERAJAT', 'pek' => 'PERANGKAT DESA', 'kawin' => 'KAWIN'],
                    ['nik' => '3208105506810002', 'nama' => 'Siti Aminah', 'shdk' => 'istri', 'jk' => 'P', 'tmp' => 'Kuningan', 'tgl' => '1981-06-15', 'pend' => 'SLTA/SEDERAJAT', 'pek' => 'WIRASWASTA', 'kawin' => 'KAWIN'],
                    ['nik' => '3208102003050003', 'nama' => 'Raka Pratama', 'shdk' => 'anak', 'jk' => 'L', 'tmp' => 'Kuningan', 'tgl' => '2005-03-20', 'pend' => 'SLTA/SEDERAJAT', 'pek' => 'PELAJAR/MAHASISWA', 'kawin' => 'BELUM KAWIN'],
                    ['nik' => '3208105109120004', 'nama' => 'Nayla Putri', 'shdk' => 'anak', 'jk' => 'P', 'tmp' => 'Kuningan', 'tgl' => '2012-09-11', 'pend' => 'TAMAT SD/SEDERAJAT', 'pek' => 'PELAJAR/MAHASISWA', 'kawin' => 'BELUM KAWIN'],
                ],
            ],
            [
                'no_kk' => '3208100101200002',
                'dusun' => 'Dusun Manis',
                'alamat' => 'Blok Balai Desa RT 001/RW 001',
                'kelas_sosial' => 'Mampu',
                'members' => [
                    ['nik' => '3208100502750005', 'nama' => 'Ujang Hidayat', 'shdk' => 'kepala_keluarga', 'jk' => 'L', 'tmp' => 'Kuningan', 'tgl' => '1975-02-05', 'pend' => 'DIPLOMA IV/STRATA I', 'pek' => 'PERANGKAT DESA', 'kawin' => 'KAWIN'],
                    ['nik' => '3208104808790006', 'nama' => 'Rina Marlina', 'shdk' => 'istri', 'jk' => 'P', 'tmp' => 'Cirebon', 'tgl' => '1979-08-08', 'pend' => 'DIPLOMA IV/STRATA I', 'pek' => 'GURU', 'kawin' => 'KAWIN'],
                    ['nik' => '3208101407020007', 'nama' => 'Fajar Nugraha', 'shdk' => 'anak', 'jk' => 'L', 'tmp' => 'Kuningan', 'tgl' => '2002-07-14', 'pend' => 'DIPLOMA IV/STRATA I', 'pek' => 'KARYAWAN SWASTA', 'kawin' => 'BELUM KAWIN'],
                ],
            ],
            [
                'no_kk' => '3208100101200003',
                'dusun' => 'Dusun Pahing',
                'alamat' => 'Blok Lereng RT 001/RW 001',
                'kelas_sosial' => 'Hampir Miskin',
                'members' => [
                    ['nik' => '3208101811690008', 'nama' => 'Asep Sunandar', 'shdk' => 'kepala_keluarga', 'jk' => 'L', 'tmp' => 'Kuningan', 'tgl' => '1969-11-18', 'pend' => 'SLTP/SEDERAJAT', 'pek' => 'PETANI/PEKEBUN', 'kawin' => 'KAWIN'],
                    ['nik' => '3208106204730009', 'nama' => 'Euis Komariah', 'shdk' => 'istri', 'jk' => 'P', 'tmp' => 'Kuningan', 'tgl' => '1973-04-22', 'pend' => 'TAMAT SD/SEDERAJAT', 'pek' => 'MENGURUS RUMAH TANGGA', 'kawin' => 'KAWIN'],
                    ['nik' => '3208100901980010', 'nama' => 'Gilang Ramadhan', 'shdk' => 'anak', 'jk' => 'L', 'tmp' => 'Kuningan', 'tgl' => '1998-01-09', 'pend' => 'SLTA/SEDERAJAT', 'pek' => 'PEDAGANG', 'kawin' => 'BELUM KAWIN'],
                ],
            ],
            [
                'no_kk' => '3208100101200004',
                'dusun' => 'Dusun Pahing',
                'alamat' => 'Blok Kebun RT 001/RW 001',
                'kelas_sosial' => 'Miskin',
                'members' => [
                    ['nik' => '3208105403580011', 'nama' => 'Marni Sukarni', 'shdk' => 'kepala_keluarga', 'jk' => 'P', 'tmp' => 'Kuningan', 'tgl' => '1958-03-14', 'pend' => 'BELUM TAMAT SD/SEDERAJAT', 'pek' => 'BURUH TANI/PERKEBUNAN', 'kawin' => 'CERAI MATI'],
                    ['nik' => '3208102505900012', 'nama' => 'Agus Salim', 'shdk' => 'anak', 'jk' => 'L', 'tmp' => 'Kuningan', 'tgl' => '1990-05-25', 'pend' => 'SLTP/SEDERAJAT', 'pek' => 'BURUH HARIAN LEPAS', 'kawin' => 'BELUM KAWIN'],
                ],
            ],
            [
                'no_kk' => '3208100101200005',
                'dusun' => 'Dusun Pon',
                'alamat' => 'Blok Pesawahan RT 001/RW 001',
                'kelas_sosial' => 'Menengah',
                'members' => [
                    ['nik' => '3208100308820013', 'nama' => 'Eman Sulaeman', 'shdk' => 'kepala_keluarga', 'jk' => 'L', 'tmp' => 'Kuningan', 'tgl' => '1982-08-03', 'pend' => 'SLTA/SEDERAJAT', 'pek' => 'PETANI/PEKEBUN', 'kawin' => 'KAWIN'],
                    ['nik' => '3208104712850014', 'nama' => 'Dewi Sartika', 'shdk' => 'istri', 'jk' => 'P', 'tmp' => 'Majalengka', 'tgl' => '1985-12-07', 'pend' => 'AKADEMI/DIPLOMA III/S. MUDA', 'pek' => 'BIDAN/PERAWAT/NAKES', 'kawin' => 'KAWIN'],
                    ['nik' => '3208106602180015', 'nama' => 'Zahra Amelia', 'shdk' => 'anak', 'jk' => 'P', 'tmp' => 'Kuningan', 'tgl' => '2018-02-26', 'pend' => 'BELUM TAMAT SD/SEDERAJAT', 'pek' => 'PELAJAR/MAHASISWA', 'kawin' => 'BELUM KAWIN'],
                ],
            ],
            [
                'no_kk' => '3208100101200006',
                'dusun' => 'Dusun Pon',
                'alamat' => 'Blok Masjid RT 001/RW 001',
                'kelas_sosial' => 'Menengah',
                'members' => [
                    ['nik' => '3208101606870016', 'nama' => 'Rudi Hartono', 'shdk' => 'kepala_keluarga', 'jk' => 'L', 'tmp' => 'Kuningan', 'tgl' => '1987-06-16', 'pend' => 'SLTA/SEDERAJAT', 'pek' => 'WIRASWASTA', 'kawin' => 'KAWIN'],
                    ['nik' => '3208105810910017', 'nama' => 'Wulan Sari', 'shdk' => 'istri', 'jk' => 'P', 'tmp' => 'Kuningan', 'tgl' => '1991-10-18', 'pend' => 'SLTA/SEDERAJAT', 'pek' => 'PEDAGANG', 'kawin' => 'KAWIN'],
                    ['nik' => '3208100105240018', 'nama' => 'Arsenio Putra', 'shdk' => 'anak', 'jk' => 'L', 'tmp' => 'Kuningan', 'tgl' => '2024-05-01', 'pend' => 'TIDAK/BELUM SEKOLAH', 'pek' => 'BELUM/TIDAK BEKERJA', 'kawin' => 'BELUM KAWIN'],
                ],
            ],
        ];

        $createdFamilies = [];
        $allResidents = [];

        foreach ($familiesSeed as $fSeed) {
            $rt = $rtByDusun[$fSeed['dusun']] ?? $fallbackRt;
            $family = Family::query()->firstOrCreate(
                ['no_kk' => $fSeed['no_kk']],
                [
                    'rt_id' => $rt?->id,
                    'alamat' => $fSeed['alamat'],
                    'kelas_sosial' => $fSeed['kelas_sosial'],
                    'is_active' => true,
                ]
            );
            $createdFamilies[] = $family;

            foreach ($fSeed['members'] as $m) {
                $res = Resident::query()->firstOrCreate(
                    ['nik' => $m['nik']],
                    [
                        'nama' => $m['nama'],
                        'family_id' => $family->id,
                        'shdk' => $m['shdk'],
                        'rt_id' => $rt?->id,
                        'jenis_kelamin' => $m['jk'],
                        'tempat_lahir' => $m['tmp'],
                        'tanggal_lahir' => $m['tgl'],
                        'agama' => 'ISLAM',
                        'pendidikan' => $m['pend'],
                        'pekerjaan' => $m['pek'],
                        'status_kawin' => $m['kawin'],
                        'golongan_darah' => 'O',
                        'kewarganegaraan' => 'WNI',
                        'alamat' => $fSeed['alamat'],
                        'status_penduduk' => 'tetap',
                        'status_dasar' => 'hidup',
                    ]
                );
                $allResidents[$m['nik']] = $res;
            }

            $mutation->syncFamilyHead($family);
        }

        // 3 Rumah Tangga (RTM)
        foreach (array_slice($createdFamilies, 0, 3) as $idx => $family) {
            $noRtm = sprintf('RTM-%03d', $idx + 1);
            $rtm = Household::query()->firstOrCreate(
                ['no_rtm' => $noRtm],
                [
                    'rt_id' => $family->rt_id,
                    'alamat' => $family->alamat,
                    'bdt_number' => sprintf('BDT-320810-%03d', $idx + 1),
                    'is_active' => true,
                ]
            );
            foreach ($family->livingMembers as $member) {
                $member->update([
                    'household_id' => $rtm->id,
                    'rtm_hubungan' => $member->id === $family->kepala_keluarga_id ? 'kepala_rumah_tangga' : 'anggota',
                ]);
            }
            $mutation->syncHouseholdHead($rtm);
        }

        // 3 Kelompok Masyarakat
        $groups = [
            ['kode' => 'KLP-TANI-01', 'nama' => 'Kelompok Tani Harapan Jaya', 'kategori' => 'Kelompok Tani', 'ketua' => '3208101811690008', 'members' => ['3208101811690008', '3208100308820013', '3208102505900012']],
            ['kode' => 'KLP-PKK-01', 'nama' => 'TP PKK Desa Babakanmulya', 'kategori' => 'PKK', 'ketua' => '3208104808790006', 'members' => ['3208104808790006', '3208105506810002', '3208104712850014', '3208106204730009']],
            ['kode' => 'KLP-KT-01', 'nama' => 'Karang Taruna Bina Karya', 'kategori' => 'Karang Taruna', 'ketua' => '3208101407020007', 'members' => ['3208101407020007', '3208100901980010', '3208102003050003']],
        ];

        foreach ($groups as $g) {
            $ketua = $allResidents[$g['ketua']] ?? null;
            $group = CommunityGroup::query()->firstOrCreate(
                ['kode' => $g['kode']],
                [
                    'nama' => $g['nama'],
                    'kategori' => $g['kategori'],
                    'ketua_resident_id' => $ketua?->id,
                    'is_active' => true,
                ]
            );
            foreach ($g['members'] as $nik) {
                if (isset($allResidents[$nik])) {
                    CommunityGroupMember::query()->firstOrCreate(
                        ['community_group_id' => $group->id, 'resident_id' => $allResidents[$nik]->id],
                        ['jabatan' => $nik === $g['ketua'] ? 'Ketua' : 'Anggota']
                    );
                }
            }
        }

        // Riwayat peristiwa kelahiran awal untuk Arsenio Putra
        $baby = $allResidents['3208100105240018'] ?? null;
        if ($baby) {
            ResidentEvent::query()->firstOrCreate(
                ['resident_id' => $baby->id, 'event_type' => 'lahir'],
                [
                    'family_id' => $baby->family_id,
                    'previous_status' => null,
                    'new_status' => 'hidup',
                    'event_date' => '2024-05-01',
                    'report_date' => '2024-05-03',
                    'notes' => 'Pencatatan kelahiran awal penduduk desa.',
                    'recorded_by' => $adminId,
                ]
            );
        }
    }
}
