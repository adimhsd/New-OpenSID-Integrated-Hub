# Panduan Deployment Produksi — cPanel Shared Hosting & Cloudflare

Panduan ini dirancang untuk memasang **New OpenSID Integrated Hub** secara aman di *shared hosting* **cPanel** (tanpa perlu Node.js di server) di balik **Cloudflare**.

---

## 1. Arsitektur 2-Folder Aman di cPanel

Kode inti, `.env`, `vendor/`, dan berkas privat (lampiran surat & dokumen PPID internal) disimpan **di luar** `public_html`:

```text
/home/CPANEL_USER/
├── desa-app/          # Kode Laravel, .env, vendor/, storage/app/private/
└── public_html/       # Hanya aset publik: index.php, .htaccess, build/, uploads/
```

Untuk membuat paket rilis siap unggah dari mesin lokal/CI (setelah commit bersih):

```bash
bash scripts/package-cpanel.sh
```

Hasil: `dist/cpanel-release.zip` berisi folder `desa-app/` (sudah dengan `vendor/` produksi tanpa dev) dan `public_html/` (sudah dengan aset statis Vite `build/`, `.htaccess` hardening, dan `public/uploads/.htaccess`).

---

## 2. Langkah Manual di cPanel

1. **MultiPHP Manager**: atur domain ke **PHP 8.3** (atau lebih baru). Pastikan ekstensi `pdo_mysql`, `gd`, `mbstring`, `intl`, `zip` aktif di *Select PHP Version*.
2. **MySQL Database Wizard**: buat database baru, user database baru, dan berikan hak `ALL PRIVILEGES`.
3. **File Manager**:
   - Unggah `dist/cpanel-release.zip` ke `/home/CPANEL_USER/` lalu ekstrak.
   - Pastikan isi `desa-app/` berada di `/home/CPANEL_USER/desa-app/` dan isi `public_html/` berada di `/home/CPANEL_USER/public_html/`.
   - Salin `desa-app/.env.production.example` menjadi `desa-app/.env`, lalu isi `APP_URL`, `DB_*`, `PUBLIC_HTML_PATH=/home/CPANEL_USER/public_html`, `VILLAGE_*`, dan `INITIAL_ADMIN_*`.
4. **Terminal cPanel / SSH**:

```bash
cd ~/desa-app
php artisan key:generate --force
php artisan migrate --force
php artisan db:seed --class=ProductionBootstrapSeeder --force
php artisan optimize
php artisan desa:check-production
```

5. **Wajib**: login ke `/login` menggunakan akun Super Admin awal, segera ganti kata sandi, lalu lengkapi **Identitas Desa** (`/admin/identitas-desa`), **Wilayah Dusun/RW/RT** (`/admin/wilayah`), dan **Perangkat Desa** (`/admin/perangkat-desa`).

> **Catatan**: Jangan pernah menjalankan `php artisan db:seed` (tanpa `--class=ProductionBootstrapSeeder`) di produksi karena `DatabaseSeeder` berisi data demo dan kata sandi lokal `password123`.

---

## 3. Konfigurasi Cloudflare

1. **DNS**: arahkan record `A` domain utama (`@`) dan `www` ke IP cPanel dengan **Proxy status = Proxied (awan oranye)**.
2. **SSL/TLS**:
   - Pastikan **AutoSSL** cPanel sudah terbit untuk domain.
   - Di Cloudflare, set **Overview → SSL/TLS encryption mode** ke **`Full (strict)`**.
   - Aktifkan **Edge Certificates → Always Use HTTPS**.
3. **Caching (Cache Rules)**:
   - Rule 1 — `/build/assets/*`: *Eligible for cache*, Edge TTL `1 year` (aman karena seluruh file Vite ber-hash).
   - Rule 2 — `/uploads/*`: *Eligible for cache*, Edge TTL `1 month`.
   - Biarkan halaman HTML dinamis & `/admin/*`, `/layanan-mandiri/*`, `/pasar-umkm/kelola/*` tetap *Bypass cache* agar cookie sesi dan CSRF selalu segar.
4. IP asli pengunjung sudah otomatis dibaca Laravel melalui `$middleware->trustProxies(at: '*')`.

---

## 4. Backup Otomatis (Cron Job) & Restore

Tambahkan jadwal cron harian di menu **cPanel → Cron Jobs** (pukul 02:00 dini hari):

```cron
0 2 * * * /bin/bash /home/CPANEL_USER/desa-app/deploy/cpanel/backup-desa.sh >> /home/CPANEL_USER/backups/backup.log 2>&1
```

Skrip mencadangkan database MySQL, `public_html/uploads`, dan `desa-app/storage/app/private` ke `~/backups/desa` dengan retensi default `14` hari.

**Prosedur Restore Darurat**:
```bash
gunzip < ~/backups/desa/db-YYYYMMDD-HHMMSS.sql.gz | mysql -u DB_USER -p DB_NAME
tar -xzf ~/backups/desa/uploads-YYYYMMDD-HHMMSS.tar.gz -C ~/public_html
tar -xzf ~/backups/desa/private-YYYYMMDD-HHMMSS.tar.gz -C ~/desa-app/storage/app
php ~/desa-app/artisan optimize:clear && php ~/desa-app/artisan optimize
```

---

## 5. Checklist Migrasi Data Awal dari OpenSID

- [ ] Ekspor data penduduk dari OpenSID lama ke CSV UTF-8.
- [ ] Pastikan struktur wilayah (**Dusun → RW → RT**) sudah dibuat di `/admin/wilayah` dengan nama yang sama agar relasi penduduk terhubung otomatis.
- [ ] Unduh template standar di `/admin/kependudukan/penduduk/template` dan sesuaikan nama kolom (`NIK`, `No_KK`, `Nama`, `SHDK`, `JK`, `Tempat_Lahir`, `Tanggal_Lahir`, `Agama`, `Pendidikan`, `Pekerjaan`, `Status_Kawin`, `Gol_Darah`, `Dusun`, `RW`, `RT`, `Alamat`).
- [ ] Impor berkas CSV di `/admin/kependudukan/penduduk` dan verifikasi jumlah jiwa & KK di `/statistik` serta **Laporan Bulanan** di `/admin/kependudukan/mutasi`.
- [ ] Atur ulang penandatangan surat (`kades` / `sekdes_an` / `ub`) di `/admin/perangkat-desa` dan uji cetak 1 surat di `/admin/layanan-surat`.
