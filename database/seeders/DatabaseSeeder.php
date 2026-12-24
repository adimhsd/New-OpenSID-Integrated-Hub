<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Dusun;
use App\Models\Rt;
use App\Models\Rw;
use App\Models\User;
use App\Models\VillageProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        foreach (UserRole::cases() as $role) {
            Role::findOrCreate($role->value, 'web');
        }

        VillageProfile::query()->updateOrCreate(
            ['nama_desa' => 'Babakanmulya'],
            [
                'kode_desa' => '3208102001',
                'kode_pos' => '45554',
                'sebutan_desa' => 'Desa',
                'sebutan_kepala_desa' => 'Kepala Desa',
                'sebutan_wilayah_dusun' => 'Dusun',
                'nama_kepala_desa' => 'H. Ahmad Suryana',
                'nama_kecamatan' => 'Jalaksana',
                'kode_kecamatan' => '320810',
                'nama_kabupaten' => 'Kuningan',
                'kode_kabupaten' => '3208',
                'nama_provinsi' => 'Jawa Barat',
                'kode_provinsi' => '32',
                'alamat_kantor' => 'Jl. Raya Babakanmulya No. 1, Kec. Jalaksana, Kab. Kuningan, Jawa Barat 45554',
                'email_desa' => 'kontak@desa-babakanmulya.id',
                'telepon_desa' => '0232-000000',
                'whatsapp_desa' => '081200000000',
                'website_desa' => 'https://desa-babakanmulya.id',
                'visi' => 'Terwujudnya Desa Babakanmulya yang maju, mandiri, transparan, dan sejahtera berbasis gotong royong serta potensi ekonomi lokal.',
                'misi' => "1. Meningkatkan kualitas pelayanan publik yang cepat, mudah, dan transparan.\n2. Memperkuat tata kelola pemerintahan desa yang akuntabel berbasis data.\n3. Menggerakkan ekonomi masyarakat melalui Pasar UMKM, BUMDes, dan Koperasi Desa Merah Putih.\n4. Membangun infrastruktur dan lingkungan desa yang nyaman serta berkelanjutan.",
                'tentang_desa' => 'Portal resmi Pemerintah Desa Babakanmulya yang mengintegrasikan informasi pemerintahan, layanan administrasi masyarakat, serta promosi produk unggulan UMKM, BUMDes, dan Koperasi Desa Merah Putih.',
                'latitude' => -6.9175000,
                'longitude' => 108.4850000,
                'social_links' => [
                    'facebook' => 'https://facebook.com',
                    'instagram' => 'https://instagram.com',
                    'youtube' => 'https://youtube.com',
                ],
            ]
        );
        VillageProfile::clearCache();

        $wilayah = [
            ['nama' => 'Dusun Manis', 'kepala' => 'Dedi Kurniawan', 'urut' => 1],
            ['nama' => 'Dusun Pahing', 'kepala' => 'Asep Saepudin', 'urut' => 2],
            ['nama' => 'Dusun Pon', 'kepala' => 'Eman Sulaeman', 'urut' => 3],
        ];

        foreach ($wilayah as $item) {
            $dusun = Dusun::query()->firstOrCreate(
                ['nama' => $item['nama']],
                ['kepala_dusun_nama' => $item['kepala'], 'urut' => $item['urut']]
            );

            foreach (['001', '002'] as $rwIdx => $rwNomor) {
                $rw = Rw::query()->firstOrCreate(
                    ['dusun_id' => $dusun->id, 'nomor' => $rwNomor],
                    ['ketua_rw_nama' => 'Ketua RW '.$rwNomor.' '.$dusun->nama, 'urut' => $rwIdx + 1]
                );

                foreach (['001', '002', '003'] as $rtIdx => $rtNomor) {
                    Rt::query()->firstOrCreate(
                        ['rw_id' => $rw->id, 'nomor' => $rtNomor],
                        ['ketua_rt_nama' => 'Ketua RT '.$rtNomor, 'urut' => $rtIdx + 1]
                    );
                }
            }
        }

        $demoUsers = [
            [
                'username' => 'superadmin',
                'name' => 'Super Admin Babakanmulya',
                'email' => 'superadmin@desa-babakanmulya.id',
                'phone' => '081200000001',
                'role' => UserRole::SUPER_ADMIN,
            ],
            [
                'username' => 'admindesa',
                'name' => 'Operator Desa Babakanmulya',
                'email' => 'admin@desa-babakanmulya.id',
                'phone' => '081200000002',
                'role' => UserRole::VILLAGE_ADMIN,
            ],
            [
                'username' => 'bumdes',
                'name' => 'Pengelola BUMDes Babakanmulya',
                'email' => 'bumdes@desa-babakanmulya.id',
                'phone' => '081200000003',
                'role' => UserRole::BUMDES_MANAGER,
            ],
            [
                'username' => 'kdmp',
                'name' => 'Pengelola KDMP Merah Putih',
                'email' => 'kdmp@desa-babakanmulya.id',
                'phone' => '081200000004',
                'role' => UserRole::KDMP_MANAGER,
            ],
            [
                'username' => 'pelapak1',
                'name' => 'Siti Aminah (UMKM Opak)',
                'email' => 'umkm@desa-babakanmulya.id',
                'phone' => '081200000005',
                'role' => UserRole::UMKM_OWNER,
            ],
        ];

        foreach ($demoUsers as $data) {
            $user = User::query()->updateOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'username' => $data['username'],
                    'phone' => $data['phone'],
                    'password' => Hash::make('password123'),
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );
            $user->syncRoles([$data['role']->value]);
        }

        $this->call([
            PortalCmsSeeder::class,
            EconomyCatalogSeeder::class,
            PopulationSidSeeder::class,
            TransparencySeeder::class,
            LetterServiceSeeder::class,
        ]);
    }
}
