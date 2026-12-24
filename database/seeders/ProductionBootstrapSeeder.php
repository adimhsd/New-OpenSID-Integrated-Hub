<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\ArticleCategory;
use App\Models\BusinessUnit;
use App\Models\LetterType;
use App\Models\ProductCategory;
use App\Models\User;
use App\Models\VillageProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/**
 * Bootstrap produksi yang idempoten: hanya membuat role, profil desa awal, kategori,
 * template surat dasar, unit resmi BUMDes/KDMP, dan 1 Super Admin tanpa data warga/produk fiktif.
 */
class ProductionBootstrapSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        foreach (UserRole::cases() as $role) {
            Role::findOrCreate($role->value, 'web');
        }

        if (VillageProfile::query()->doesntExist()) {
            VillageProfile::query()->create([
                'nama_desa' => env('VILLAGE_NAME', 'Nama Desa'),
                'sebutan_desa' => env('VILLAGE_TERM', 'Desa'),
                'sebutan_kepala_desa' => env('VILLAGE_HEAD_TERM', 'Kepala Desa'),
                'sebutan_wilayah_dusun' => env('VILLAGE_HAMLET_TERM', 'Dusun'),
                'nama_kecamatan' => env('VILLAGE_SUBDISTRICT', 'Nama Kecamatan'),
                'nama_kabupaten' => env('VILLAGE_REGENCY', 'Nama Kabupaten'),
                'nama_provinsi' => env('VILLAGE_PROVINCE', 'Nama Provinsi'),
                'website_desa' => env('APP_URL'),
            ]);
            VillageProfile::clearCache();
        }

        foreach (['Pengumuman', 'Kegiatan Desa', 'Pembangunan', 'Ekonomi Desa'] as $idx => $name) {
            ArticleCategory::query()->firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'urut' => $idx + 1]
            );
        }

        foreach ([
            'Kuliner & Olahan Pangan',
            'Pertanian & Perkebunan',
            'Kerajinan & Kriya',
            'Sembako & Kebutuhan Pokok',
            'Jasa & Lainnya',
        ] as $idx => $name) {
            ProductCategory::query()->firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'urut' => $idx + 1, 'is_active' => true]
            );
        }

        foreach (LetterServiceSeeder::defaultTypes() as $t) {
            LetterType::query()->firstOrCreate(
                ['slug' => Str::slug($t['name'])],
                $t + ['is_mandiri_enabled' => true, 'is_active' => true]
            );
        }

        BusinessUnit::officialUnit('bumdes');
        BusinessUnit::officialUnit('kdmp');

        if (User::role(UserRole::SUPER_ADMIN->value)->doesntExist()) {
            $plain = (string) env('INITIAL_ADMIN_PASSWORD', '');
            $generated = $plain === '';
            if ($generated) {
                $plain = Str::password(16);
            }

            $user = User::query()->create([
                'name' => env('INITIAL_ADMIN_NAME', 'Super Administrator'),
                'username' => env('INITIAL_ADMIN_USERNAME', 'superadmin'),
                'email' => env('INITIAL_ADMIN_EMAIL', 'superadmin@desa.local'),
                'password' => Hash::make($plain),
                'is_active' => true,
                'email_verified_at' => now(),
            ]);
            $user->syncRoles([UserRole::SUPER_ADMIN->value]);

            if ($generated) {
                $this->command?->warn("Super Admin dibuat: {$user->email} | Password sementara: {$plain} (segera ganti setelah login)");
            }
        }
    }
}
