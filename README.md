# New OpenSID Integrated Hub (`desa-babakanmulya.id`)

Platform terintegrasi **Portal Pemerintahan Desa**, **Sistem Informasi Desa (SID)**, dan **3 Kanal Ekonomi Desa** dengan alur pemesanan sederhana via WhatsApp (`wa.me`). Dirancang agar ringan dan dapat dijalankan langsung di *shared hosting* **cPanel (MultiPHP >= 8.3)** di balik **Cloudflare**.

## 5 Pilar Sistem

1. **Portal Pemerintahan Desa** (`/`) — informasi resmi, profil, SOTK, berita, transparansi, dan pengaduan warga.
2. **Sistem Informasi Desa (SID)** (`/admin`, `/layanan-mandiri`) — kependudukan, mutasi, statistik, bantuan sosial, dan layanan surat PDF.
3. **Pasar UMKM** (`/pasar-umkm`, `/pasar-umkm/kelola`) — katalog produk unggulan warga dengan pemesanan via WhatsApp pemilik usaha.
4. **BUMDes** (`/bumdes`, `/bumdes/kelola`) — etalase produk unggulan unit usaha BUMDes.
5. **KDMP — Koperasi Desa Merah Putih** (`/kdmp`, `/kdmp/kelola`) — katalog resmi produk Koperasi Desa Merah Putih.

## Tech Stack

- **Backend**: Laravel 13 (`PHP >= 8.3`), Eloquent ORM, Spatie Permission v8, Session Auth
- **Frontend**: Inertia.js 3, React 19.3, TypeScript, Tailwind CSS 4, `shadcn/ui` (Radix UI), Lucide Icons
- **Build & Runtime cPanel**: Vite 8 (output statis ke `public/build/` — tanpa daemon Node.js di server produksi)
- **Database**: MySQL 8 / MariaDB 10.11+
- **Media**: Disk `public_uploads` (`public/uploads/`) agar aman pada cPanel tanpa ketergantungan `symlink()`
- **SEO & Preview WhatsApp**: Meta tag OpenGraph dirender langsung dari server PHP di `resources/views/app.blade.php`

## Setup Pengembangan Lokal

```bash
composer install
cp .env.example .env
php artisan key:generate
# Sesuaikan koneksi DB_* pada .env terlebih dahulu
php artisan migrate --seed
npm install
npm run build
php artisan serve --port=8085
```

Untuk verifikasi:

```bash
npx tsc --noEmit && npm run build && php artisan test
```

## Progres Milestone

- [x] **M0** — Reverse Engineering OpenSID & penyusunan PRD
- [x] **M1** — Scaffold Laravel 13 + Inertia 3 + React 19, RBAC, Identitas Desa, Wilayah (`dusuns` → `rws` → `rts`), & Manajemen Pengguna
- [x] **M2** — Portal Pemerintahan Desa & CMS Publik (Profil, SOTK, Berita, Agenda, Galeri, PPID, & Pengaduan Warga)
- [x] **M3** — Katalog Terpadu Pasar UMKM, BUMDes & KDMP (Transaksi WhatsApp `wa.me` + Verifikasi & Moderasi Admin)
- [x] **M4** — Master Kependudukan SID (Penduduk, KK, RTM, Kelompok, State Machine Mutasi & Impor/Ekspor CSV)
- [x] **M5** — Statistik, Transparansi APBDes, Pembangunan & Bantuan Sosial
- [x] **M6** — Layanan Surat Digital PDF & Portal Layanan Mandiri Warga
- [x] **M7** — Testing & Validasi Kesetaraan OpenSID
- [ ] **M8** — Paket Produksi cPanel & Cloudflare
