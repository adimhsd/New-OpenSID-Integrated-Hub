<?php

namespace Database\Seeders;

use App\Models\BusinessUnit;
use App\Models\Dusun;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class EconomyCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Kuliner & Olahan Pangan',
            'Hasil Pertanian & Perkebunan',
            'Kerajinan & Kriya',
            'Sembako & Kebutuhan Pokok',
            'Jasa & Unit Layanan',
        ];

        $catMap = [];
        foreach ($categories as $idx => $name) {
            $slug = Str::slug($name);
            $cat = ProductCategory::query()->firstOrCreate(
                ['slug' => $slug],
                ['name' => $name, 'urut' => $idx + 1, 'is_active' => true]
            );
            $catMap[$slug] = $cat->id;
        }

        $dusunManis = Dusun::query()->where('nama', 'Dusun Manis')->value('id');
        $dusunPahing = Dusun::query()->where('nama', 'Dusun Pahing')->value('id');
        $adminId = User::query()->where('username', 'admindesa')->value('id');
        $pelapakUser = User::query()->where('username', 'pelapak1')->first();
        $bumdesUser = User::query()->where('username', 'bumdes')->first();
        $kdmpUser = User::query()->where('username', 'kdmp')->first();

        // 1. UMKM Terverifikasi (milik pelapak1)
        $umkmSiti = BusinessUnit::query()->firstOrCreate(
            ['slug' => 'opak-ketan-ibu-siti'],
            [
                'owner_user_id' => $pelapakUser?->id,
                'dusun_id' => $dusunManis,
                'type' => 'umkm',
                'name' => 'Opak Ketan Ibu Siti',
                'owner_display_name' => 'Siti Aminah',
                'description' => 'Produksi rumahan opak ketan bakar dan rangginang khas Babakanmulya sejak 2015. Tanpa bahan pengawet, renyah, dan cocok untuk oleh-oleh.',
                'address' => 'RT 002 / RW 001 Dusun Manis, Desa Babakanmulya',
                'whatsapp_number' => '081200000005',
                'verification_status' => 'approved',
                'verified_by' => $adminId,
                'verified_at' => now(),
                'is_active' => true,
            ]
        );

        // 2. UMKM Menunggu Verifikasi (untuk uji moderasi admin)
        BusinessUnit::query()->firstOrCreate(
            ['slug' => 'kopi-lereng-ciremai-kang-asep'],
            [
                'owner_user_id' => null,
                'dusun_id' => $dusunPahing,
                'type' => 'umkm',
                'name' => 'Kopi Lereng Ciremai Kang Asep',
                'owner_display_name' => 'Asep Sunandar',
                'description' => 'Biji kopi sangrai dan kopi bubuk robusta pilihan hasil petani lokal lereng Gunung Ciremai.',
                'address' => 'RT 001 / RW 002 Dusun Pahing, Desa Babakanmulya',
                'whatsapp_number' => '081200000099',
                'verification_status' => 'pending',
                'is_active' => true,
            ]
        );

        // 3. Unit Resmi BUMDes
        $bumdes = BusinessUnit::query()->firstOrCreate(
            ['slug' => 'bumdes-maju-bersama-babakanmulya'],
            [
                'owner_user_id' => $bumdesUser?->id,
                'dusun_id' => $dusunManis,
                'type' => 'bumdes',
                'name' => 'BUMDes Maju Bersama Babakanmulya',
                'owner_display_name' => 'Pengurus BUMDes Babakanmulya',
                'description' => 'Badan Usaha Milik Desa Babakanmulya yang mengelola unit usaha pangan organik, persewaan perlengkapan acara, dan layanan produktif desa.',
                'address' => 'Kantor BUMDes, Jl. Raya Babakanmulya No. 1',
                'whatsapp_number' => '081200000003',
                'verification_status' => 'approved',
                'verified_by' => $adminId,
                'verified_at' => now(),
                'is_active' => true,
            ]
        );

        // 4. Unit Resmi KDMP
        $kdmp = BusinessUnit::query()->firstOrCreate(
            ['slug' => 'koperasi-desa-merah-putih-babakanmulya'],
            [
                'owner_user_id' => $kdmpUser?->id,
                'dusun_id' => $dusunManis,
                'type' => 'kdmp',
                'name' => 'Koperasi Desa Merah Putih Babakanmulya',
                'owner_display_name' => 'Pengurus KDMP Babakanmulya',
                'description' => 'Koperasi resmi Desa Babakanmulya yang menyediakan kebutuhan pokok, sembako terjangkau, serta sarana produksi pertanian bagi warga.',
                'address' => 'Gerai KDMP, Kompleks Balai Desa Babakanmulya',
                'whatsapp_number' => '081200000004',
                'verification_status' => 'approved',
                'verified_by' => $adminId,
                'verified_at' => now(),
                'is_active' => true,
            ]
        );

        $products = [
            [
                'business_unit_id' => $umkmSiti->id,
                'category_id' => $catMap['kuliner-olahan-pangan'],
                'name' => 'Opak Ketan Bakar Khas Babakanmulya',
                'description' => 'Opak ketan asli yang dibakar tradisional di atas arang. Kemasan praktis isi 20 lembar, tahan lama, gurih renyah.',
                'price' => 25000,
                'discount_price' => null,
                'unit' => 'bungkus',
                'stock_qty' => 45,
                'availability_status' => 'available',
                'approval_status' => 'approved',
                'is_featured' => true,
            ],
            [
                'business_unit_id' => $umkmSiti->id,
                'category_id' => $catMap['kuliner-olahan-pangan'],
                'name' => 'Rangginang Gurih Tradisional',
                'description' => 'Rangginang ketan bumbu bawang putih & terasi pilihan, siap goreng untuk camilan keluarga atau suguhan tamu.',
                'price' => 22000,
                'discount_price' => 19000,
                'unit' => 'pack',
                'stock_qty' => 20,
                'availability_status' => 'limited',
                'approval_status' => 'approved',
                'is_featured' => false,
            ],
            [
                'business_unit_id' => $bumdes->id,
                'category_id' => $catMap['hasil-pertanian-perkebunan'],
                'name' => 'Beras Organik Babakanmulya 5 Kg',
                'description' => 'Beras pulen hasil panen kelompok tani binaan BUMDes dengan pengairan mata air pegunungan.',
                'price' => 68000,
                'discount_price' => null,
                'unit' => 'karung',
                'stock_qty' => 60,
                'availability_status' => 'available',
                'approval_status' => 'approved',
                'is_featured' => true,
            ],
            [
                'business_unit_id' => $bumdes->id,
                'category_id' => $catMap['jasa-unit-layanan'],
                'name' => 'Sewa Tenda & Kursi Hajatan (Paket Hemat)',
                'description' => 'Paket sewa tenda ukuran 4x6 meter beserta 50 kursi plastik untuk acara keluarga atau kegiatan warga.',
                'price' => 350000,
                'discount_price' => null,
                'unit' => 'paket',
                'stock_qty' => 5,
                'availability_status' => 'preorder',
                'approval_status' => 'approved',
                'is_featured' => false,
            ],
            [
                'business_unit_id' => $kdmp->id,
                'category_id' => $catMap['sembako-kebutuhan-pokok'],
                'name' => 'Paket Sembako Hemat Merah Putih',
                'description' => 'Paket berisi beras 3 kg, minyak goreng 1 liter, gula pasir 1 kg, dan telur ayam 1/2 kg dengan harga terjangkau.',
                'price' => 95000,
                'discount_price' => 89000,
                'unit' => 'paket',
                'stock_qty' => 35,
                'availability_status' => 'available',
                'approval_status' => 'approved',
                'is_featured' => true,
            ],
            [
                'business_unit_id' => $kdmp->id,
                'category_id' => $catMap['hasil-pertanian-perkebunan'],
                'name' => 'Pupuk Organik Cair & Saprotan KDMP',
                'description' => 'Pupuk organik cair ramah lingkungan untuk meningkatkan kesuburan tanaman padi, sayuran, dan palawija.',
                'price' => 45000,
                'discount_price' => null,
                'unit' => 'botol',
                'stock_qty' => 50,
                'availability_status' => 'available',
                'approval_status' => 'approved',
                'is_featured' => false,
            ],
        ];

        foreach ($products as $p) {
            $slug = Str::slug($p['name']);
            Product::query()->firstOrCreate(
                ['slug' => $slug],
                $p + [
                    'slug' => $slug,
                    'approved_by' => $adminId,
                    'approved_at' => now(),
                    'is_active' => true,
                ]
            );
        }
    }
}
