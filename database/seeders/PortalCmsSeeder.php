<?php

namespace Database\Seeders;

use App\Models\Agenda;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\CitizenComplaint;
use App\Models\PublicDocument;
use App\Models\User;
use App\Models\VillageOfficial;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PortalCmsSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Perangkat Desa & BPD (SOTK)
        $officials = [
            ['name' => 'H. Ahmad Suryana', 'jabatan' => 'Kepala Desa', 'unit' => 'pemerintah_desa', 'signing_role' => 'kades', 'pendidikan' => 'S1', 'urut' => 1],
            ['name' => 'Ujang Hidayat, S.AP', 'jabatan' => 'Sekretaris Desa', 'unit' => 'pemerintah_desa', 'signing_role' => 'sekdes_an', 'pendidikan' => 'S1', 'urut' => 2],
            ['name' => 'Rina Marlina', 'jabatan' => 'Kasi Pemerintahan', 'unit' => 'pemerintah_desa', 'signing_role' => 'ub', 'pendidikan' => 'S1', 'urut' => 3],
            ['name' => 'Yudi Prasetyo', 'jabatan' => 'Kaur Keuangan', 'unit' => 'pemerintah_desa', 'signing_role' => 'none', 'pendidikan' => 'D3', 'urut' => 4],
            ['name' => 'Dedi Kurniawan', 'jabatan' => 'Kepala Dusun Manis', 'unit' => 'pemerintah_desa', 'signing_role' => 'none', 'pendidikan' => 'SMA', 'urut' => 5],
            ['name' => 'H. Maman Suparman', 'jabatan' => 'Ketua BPD', 'unit' => 'bpd', 'signing_role' => 'none', 'pendidikan' => 'S1', 'urut' => 1],
        ];

        foreach ($officials as $o) {
            VillageOfficial::query()->firstOrCreate(
                ['name' => $o['name'], 'jabatan' => $o['jabatan']],
                $o + ['is_active' => true]
            );
        }

        // 2. Kategori & Berita Desa
        $categories = ['Pemerintahan', 'Pembangunan', 'Ekonomi & UMKM', 'Pengumuman'];
        $catMap = [];
        foreach ($categories as $idx => $name) {
            $slug = Str::slug($name);
            $cat = ArticleCategory::query()->firstOrCreate(
                ['slug' => $slug],
                ['name' => $name, 'urut' => $idx + 1, 'is_active' => true]
            );
            $catMap[$slug] = $cat->id;
        }

        $authorId = User::query()->where('username', 'admindesa')->value('id');

        $articles = [
            [
                'category_id' => $catMap['pemerintahan'],
                'title' => 'Peluncuran Portal Resmi & Digitalisasi Layanan Desa Babakanmulya',
                'excerpt' => 'Pemerintah Desa Babakanmulya meluncurkan portal terpadu yang menghubungkan informasi pemerintahan, Pasar UMKM, BUMDes, dan KDMP.',
                'content' => "Pemerintah Desa Babakanmulya resmi menghadirkan portal digital terpadu sebagai langkah meningkatkan keterbukaan informasi publik dan kemudahan layanan masyarakat.\n\nMelalui portal ini, warga dapat memantau berita kegiatan desa, melihat susunan perangkat desa, mengunduh dokumen informasi publik PPID, serta menyampaikan pengaduan secara daring dengan kode tiket pelacakan.\n\nSelain itu, pada tahap berikutnya portal ini akan dilengkapi katalog Pasar UMKM warga, etalase BUMDes, dan Koperasi Desa Merah Putih (KDMP) dengan pemesanan langsung melalui WhatsApp tanpa biaya tambahan.",
                'is_featured' => true,
                'published_at' => now()->subDays(2),
            ],
            [
                'category_id' => $catMap['pembangunan'],
                'title' => 'Musyawarah Perencanaan Pembangunan Desa (Musrenbangdes) Tahun Mendatang',
                'excerpt' => 'Perwakilan dusun, BPD, tokoh masyarakat, dan pemuda menyepakati prioritas pembangunan infrastruktur dan pemberdayaan ekonomi.',
                'content' => "Bertempat di Aula Kantor Desa Babakanmulya, Musrenbangdes dihadiri oleh perangkat desa, BPD, ketua RW/RT dari Dusun Manis, Pahing, dan Pon, serta perwakilan kelompok tani dan pelaku UMKM.\n\nPrioritas yang disepakati meliputi perbaikan jalan lingkungan, optimalisasi saluran drainase, serta penguatan sarana pemasaran produk unggulan desa.",
                'is_featured' => false,
                'published_at' => now()->subDays(5),
            ],
            [
                'category_id' => $catMap['ekonomi-umkm'],
                'title' => 'Pendataan Pelaku UMKM Unggulan untuk Katalog Pasar Desa',
                'excerpt' => 'Warga pelaku usaha kuliner, kerajinan, dan pertanian diundang mendaftarkan usahanya untuk masuk ke katalog Pasar UMKM Desa.',
                'content' => "Dalam rangka memperluas jangkauan pemasaran produk lokal seperti opak ketan, olahan pangan rumah tangga, dan hasil pertanian segar, Pemerintah Desa membuka pendataan pelaku UMKM dari seluruh dusun.\n\nSetiap pelaku usaha nantinya dapat mengelola profil usaha, foto produk, harga, dan ketersediaan secara mandiri serta menerima pesanan langsung melalui WhatsApp.",
                'is_featured' => false,
                'published_at' => now()->subDays(8),
            ],
            [
                'category_id' => $catMap['pengumuman'],
                'title' => 'Jadwal Pelayanan Administrasi Kantor Desa Hari Kerja',
                'excerpt' => 'Informasi jam buka pelayanan kantor Desa Babakanmulya Senin sampai Jumat pukul 08.00 hingga 15.00 WIB.',
                'content' => "Kepada seluruh warga Desa Babakanmulya, pelayanan administrasi kependudukan dan surat menyurat di Kantor Desa dibuka setiap hari Senin hingga Jumat pukul 08.00 – 15.00 WIB (istirahat pukul 12.00 – 13.00 WIB).\n\nUntuk pertanyaan atau informasi lebih lanjut, warga dapat menghubungi layanan pengaduan melalui portal resmi ini.",
                'is_featured' => false,
                'published_at' => now()->subDays(12),
            ],
        ];

        foreach ($articles as $a) {
            $slug = Str::slug($a['title']);
            Article::query()->firstOrCreate(
                ['slug' => $slug],
                $a + [
                    'slug' => $slug,
                    'author_id' => $authorId,
                    'is_published' => true,
                    'views_count' => 15,
                ]
            );
        }

        // 3. Agenda Kegiatan Desa
        $agendas = [
            [
                'title' => 'Kerja Bakti Bersih Lingkungan Serentak',
                'description' => 'Gotong royong pembersihan saluran air dan fasilitas umum di seluruh wilayah Dusun Manis, Pahing, dan Pon.',
                'location' => 'Lingkungan RT/RW masing-masing',
                'organizer' => 'Pemerintah Desa & Karang Taruna',
                'start_at' => now()->addDays(4)->setTime(7, 30),
                'end_at' => now()->addDays(4)->setTime(10, 30),
            ],
            [
                'title' => 'Sosialisasi Pasar UMKM & Koperasi Desa Merah Putih',
                'description' => 'Pendampingan foto produk, penentuan harga, dan cara penggunaan dashboard pengelola bagi pelaku usaha desa.',
                'location' => 'Aula Kantor Desa Babakanmulya',
                'organizer' => 'Pemdes, BUMDes & KDMP',
                'start_at' => now()->addDays(10)->setTime(9, 0),
                'end_at' => now()->addDays(10)->setTime(12, 0),
            ],
            [
                'title' => 'Rapat Koordinasi Perangkat Desa & BPD',
                'description' => 'Evaluasi pelaksanaan kegiatan triwulan dan penyiapan laporan transparansi informasi publik.',
                'location' => 'Ruang Rapat Balai Desa',
                'organizer' => 'Sekretariat Desa',
                'start_at' => now()->subDays(6)->setTime(9, 0),
                'end_at' => now()->subDays(6)->setTime(11, 30),
            ],
        ];

        foreach ($agendas as $ag) {
            Agenda::query()->firstOrCreate(['title' => $ag['title']], $ag + ['is_published' => true]);
        }

        // 4. Dokumen Informasi Publik (PPID) pada disk private `local`
        $localDisk = Storage::disk('local');
        $samplePdfContent = "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n";
        $docs = [
            [
                'title' => 'Ringkasan Laporan Penyelenggaraan Pemerintahan Desa (LPPD)',
                'description' => 'Ringkasan capaian program kerja tahunan Pemerintah Desa Babakanmulya.',
                'ppid_category' => 'berkala',
                'document_type' => 'laporan',
                'nomor_dokumen' => 'LPPD/001/'.now()->year,
                'year' => (int) now()->year,
                'file_path' => 'dokumen/sample-lppd.pdf',
                'original_name' => 'Ringkasan-LPPD-Babakanmulya.pdf',
                'is_published' => true,
            ],
            [
                'title' => 'Peraturan Desa tentang Pengelolaan BUMDes',
                'description' => 'Dokumen produk hukum desa mengenai tata kelola unit usaha BUMDes.',
                'ppid_category' => 'setiap_saat',
                'document_type' => 'perdes',
                'nomor_dokumen' => 'PERDES/02/'.now()->year,
                'year' => (int) now()->year,
                'file_path' => 'dokumen/sample-perdes-bumdes.pdf',
                'original_name' => 'Perdes-BUMDes-Babakanmulya.pdf',
                'is_published' => true,
            ],
            [
                'title' => 'Arsip Internal Daftar Verifikasi (Dikecualikan)',
                'description' => 'Dokumen internal yang tidak dipublikasikan kepada umum.',
                'ppid_category' => 'dikecualikan',
                'document_type' => 'lainnya',
                'nomor_dokumen' => 'INT/01/'.now()->year,
                'year' => (int) now()->year,
                'file_path' => 'dokumen/sample-internal.pdf',
                'original_name' => 'Arsip-Internal.pdf',
                'is_published' => false,
            ],
        ];

        foreach ($docs as $d) {
            if (! $localDisk->exists($d['file_path'])) {
                $localDisk->put($d['file_path'], $samplePdfContent);
            }
            PublicDocument::query()->firstOrCreate(
                ['title' => $d['title']],
                $d + [
                    'file_size' => strlen($samplePdfContent),
                    'file_ext' => 'pdf',
                    'published_at' => now()->toDateString(),
                ]
            );
        }

        // 5. Contoh Pengaduan Warga
        CitizenComplaint::query()->firstOrCreate(
            ['ticket_code' => 'ADU-DEMO-0001'],
            [
                'reporter_name' => 'Budi Santoso',
                'reporter_nik' => '3208100101900001',
                'reporter_phone' => '081234567890',
                'is_anonymous' => false,
                'category' => 'Infrastruktur & Jalan',
                'subject' => 'Lampu penerangan jalan di pertigaan Dusun Manis redup',
                'message' => 'Mohon bantuan pengecekan lampu penerangan jalan di dekat pertigaan RW 001 Dusun Manis karena sudah dua malam mati.',
                'location' => 'Pertigaan RW 001 Dusun Manis',
                'status' => 'resolved',
                'is_public' => true,
                'admin_response' => 'Terima kasih atas laporannya. Tim teknis desa telah mengganti unit lampu pada hari berikutnya dan saat ini sudah menyala normal.',
                'responded_by' => $authorId,
                'responded_at' => now()->subDay(),
            ]
        );

        CitizenComplaint::query()->firstOrCreate(
            ['ticket_code' => 'ADU-DEMO-0002'],
            [
                'reporter_name' => 'Siti Nurhaliza',
                'reporter_nik' => '3208100202920002',
                'reporter_phone' => '081298765432',
                'is_anonymous' => true,
                'category' => 'Kebersihan & Lingkungan',
                'subject' => 'Saluran air depan pos kamling perlu dibersihkan',
                'message' => 'Terdapat tumpukan daun dan sampah plastik yang menghambat aliran air saat hujan turun.',
                'location' => 'RW 002 Dusun Pahing',
                'status' => 'waiting',
                'is_public' => false,
            ]
        );
    }
}
