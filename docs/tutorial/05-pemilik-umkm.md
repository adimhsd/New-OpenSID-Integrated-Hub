# Panduan Penggunaan — Pemilik UMKM (`umkm_owner`)

**Akun Seeder Demo:**
- **Username:** `pelapak1` *(hanya untuk akun demo lama)*
- **Email:** `umkm@desa-babakanmulya.id`
- **Password Demo:** `password123` *(khusus lokal; wajib diganti di server produksi)*
- **Hak Akses:** Terisolasi khusus untuk mengelola profil toko dan produk milik sendiri di `/pasar-umkm/kelola` serta **Profil Akun** (`/akun`). *Tidak dapat mengakses `/admin`, `/bumdes/kelola`, maupun `/kdmp/kelola` (tombol kelola kanal lain juga otomatis disembunyikan).*

---

## Tahap 1A: Pendaftaran Mandiri Usaha Baru *(Untuk Pelaku UMKM Baru)*

Bagi pelaku UMKM yang belum memiliki akun, pendaftaran dilakukan mandiri tanpa harus melalui admin terlebih dahulu:

1. Buka katalog Pasar UMKM (`https://desa-babakanmulya.id/pasar-umkm`), lalu klik tombol **Daftarkan Usaha** *(atau langsung buka `/pasar-umkm/daftar`)*.
2. Isi bagian **1. Akun Pemilik**:
   - **Nama Lengkap Pemilik** *(wajib)*.
   - **Email** *(wajib — dipakai untuk login ke dashboard UMKM)*.
   - **Kata Sandi** *(minimal 8 karakter)* dan **Ulangi Kata Sandi**. Gunakan ikon mata di kanan kolom untuk memastikan tidak salah ketik.
3. Isi bagian **2. Profil Usaha**:
   - **Nama Usaha / Toko** *(wajib)*.
   - **No. WhatsApp Pemesanan** *(wajib — nomor aktif penerima pesanan pembeli)*.
   - **Dusun** *(opsional)* dan **Alamat Usaha** *(patokan RT/RW)*.
   - **Media Sosial Usaha (Opsional)** — cukup 1 tautan akun (Instagram, TikTok, Facebook, dll.).
   - **Deskripsi Singkat Usaha**.
4. Klik **Daftar & Mulai Kelola UMKM**. Anda langsung masuk ke `/pasar-umkm/kelola` dengan status **Menunggu Verifikasi** oleh Admin Desa.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 1. Halaman Pendaftaran Mandiri Usaha UMKM**
> - **Link akses:** `https://desa-babakanmulya.id/pasar-umkm/daftar`
> - **Deskripsi:** Formulir pendaftaran tanpa username (cukup Nama Lengkap, Email, Kata Sandi berikon lihat sandi, serta data profil usaha termasuk WA dan Media Sosial opsional).

---

## Tahap 1B: Login Akun UMKM Terdaftar

1. Buka halaman login di `https://desa-babakanmulya.id/login`.
2. Masukkan **Email** yang didaftarkan (contoh akun demo: `umkm@desa-babakanmulya.id`).
3. Masukkan **Kata Sandi** (klik ikon mata bila perlu memeriksa ketikan).
4. Klik **Masuk**. Sistem otomatis mengarahkan Anda ke `/pasar-umkm/kelola`.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 2. Halaman Login Pemilik UMKM**
> - **Link akses:** `https://desa-babakanmulya.id/login`
> - **Deskripsi:** Formulir masuk sistem dengan input Email/Username, Kata Sandi berikon lihat sandi, dan tombol Masuk.

---

## Tahap 2: Dashboard Kelola Pasar UMKM & Status Verifikasi

Pada dashboard `/pasar-umkm/kelola`, perhatikan beberapa elemen penting:
- **Banner Status Usaha** *(tampil jika belum terverifikasi)*:
  - *Menunggu Verifikasi*: Anda sudah dapat melengkapi profil dan menambah produk sementara menunggu persetujuan Admin Desa.
  - *Ditolak / Perlu Revisi*: baca alasan penolakan, perbaiki profil usaha, lalu simpan untuk mengajukan ulang secara otomatis.
- **4 Kartu Statistik:** Total Produk, Produk Tayang, Produk Unggulan, dan **Klik Pesan WA**.
- **Tab Katalog Produk** dan **Tab Profil Usaha & WhatsApp**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 3. Dashboard Kelola Pasar UMKM**
> - **Link akses:** `https://desa-babakanmulya.id/pasar-umkm/kelola`
> - **Deskripsi:** Tampilan utama workspace UMKM dengan banner status verifikasi (bila pending), 4 kartu statistik, tombol Etalase Publik, dan tombol Tambah Produk.

---

## Tahap 3: Melengkapi Profil Usaha, Foto Sampul, Media Sosial & Pin Google Maps

1. Klik tab **Profil Usaha & WhatsApp**.
2. Lengkapi/perbarui data toko Anda:
   - **Nama Usaha / Unit** *(wajib)* & **Nama Pemilik / Pengurus**.
   - **Nomor WhatsApp Pemesanan** *(wajib)*.
   - **Wilayah Dusun** & **Alamat Lengkap**.
   - **Media Sosial Usaha (Opsional):** masukkan 1 tautan akun (mis. `https://instagram.com/tokokita` atau `https://tiktok.com/@tokokita`).
   - **Deskripsi Usaha:** ceritakan produk unggulan, jam buka, atau keunggulan usaha Anda. *(Tampil dalam 1 kolom penuh rapi di kartu etalase toko).*
   - **Pin Lokasi Google Maps (Opsional):** buka Google Maps → arahkan pin ke lokasi toko → pilih *Bagikan → Salin tautan* → tempel pada kolom ini. Setelah tersimpan, tautan **Lihat pin lokasi tersimpan di Google Maps** akan muncul di bawah kolom.
   - **Logo / Foto Usaha** & **Foto Sampul (Opsional):** pratinjau foto tersimpan muncul di atas tombol unggah. Foto sampul akan tampil sebagai banner utama pada etalase toko dan direktori `/pasar-umkm`.
3. Klik **Simpan Profil Usaha**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 4. Tab Profil Usaha, Foto Sampul & Pin Lokasi Google Maps**
> - **Link akses:** `https://desa-babakanmulya.id/pasar-umkm/kelola` *(tab Profil Usaha & WhatsApp)*
> - **Deskripsi:** Formulir profil toko UMKM lengkap dengan WA, media sosial opsional, pin lokasi Google Maps, serta pratinjau Logo dan Foto Sampul.

---

## Tahap 4: Mengelola Katalog Produk UMKM

> **Aturan Moderasi UMKM:**
> - Setiap **produk baru** berstatus **Menunggu Persetujuan** hingga disetujui Admin Desa agar katalog desa tetap terkurasi.
> - Setiap **perubahan/edit produk** yang sudah tayang oleh pelaku UMKM akan otomatis kembali ke antrean **verifikasi ulang** Admin Desa (sedangkan perubahan cepat pada dropdown **Ketersediaan** langsung berlaku tanpa antre ulang).

### 4.1 Menambah Produk Baru
1. Kembali ke tab **Katalog Produk**, lalu klik **Tambah Produk**.
2. Isi **Nama Produk**, **Kategori**, **Satuan** (`pcs`, `bungkus`, `kg`, dll.), **Harga (Rp)**, **Harga Promo (Opsional)**, **Perkiraan Stok**, **Status Ketersediaan**, dan **Deskripsi Produk**.
3. Unggah hingga **4 Foto Produk** (otomatis dikonversi ke WebP, maks. 3 MB/foto).
4. Pastikan **Aktifkan produk ini** tercentang, lalu klik **Simpan Produk**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 5. Modal Tambah / Edit Produk UMKM**
> - **Link akses:** `https://desa-babakanmulya.id/pasar-umkm/kelola` *(klik Tambah Produk)*
> - **Deskripsi:** Formulir dialog untuk menambah atau mengedit produk UMKM beserta unggahan hingga 4 foto.

### 4.2 Update Ketersediaan Cepat, Edit & Hapus
- Gunakan dropdown **Ketersediaan** (*Tersedia*, *Stok Terbatas*, *Pre-Order*, *Habis*) langsung di baris tabel agar pembeli mendapat info stok terbaru.
- Klik ikon **Pensil** untuk mengedit produk atau menghapus foto lama.
- Klik ikon **Tempat Sampah** untuk menghapus produk yang sudah tidak dijual.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 6. Tabel Katalog Produk UMKM & Status Moderasi**
> - **Link akses:** `https://desa-babakanmulya.id/pasar-umkm/kelola` *(tab Katalog Produk)*
> - **Deskripsi:** Tabel daftar produk UMKM lengkap dengan harga, dropdown ketersediaan cepat, status moderasi (*Menunggu*/*Disetujui*/*Ditolak*), dan jumlah Klik WA.

---

## Tahap 5: Melihat Etalase Toko Publik & Detail Produk

1. Setelah usaha dan produk disetujui Admin Desa, klik tombol **Etalase Publik** (contoh: `/pasar-umkm/toko/opak-ketan-ibu-siti`).
2. Pastikan foto sampul, logo, deskripsi 1 kolom penuh, tombol **Chat WhatsApp**, **Media Sosial**, dan **Lokasi Peta** sudah sesuai.
3. Klik salah satu produk untuk melihat halaman detail (`/pasar-umkm/produk/{slug}`) dan uji klik tombol **Pesan via WhatsApp**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 7. Halaman Etalase Toko Publik UMKM**
> - **Link akses:** `https://desa-babakanmulya.id/pasar-umkm/toko/opak-ketan-ibu-siti` *(sesuaikan slug toko Anda)*
> - **Deskripsi:** Tampilan publik toko UMKM dengan banner foto sampul, profil pemilik, deskripsi toko, tombol Chat WhatsApp, Media Sosial, Lokasi Peta, dan daftar produk.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 8. Halaman Detail Produk & Tombol Pesan via WhatsApp**
> - **Link akses:** `https://desa-babakanmulya.id/pasar-umkm/produk/opak-ketan-bakar-khas-babakanmulya`
> - **Deskripsi:** Tampilan detail produk lengkap dengan galeri foto, harga, status ketersediaan, kartu penjual, dan tombol hijau Pesan via WhatsApp.

---

## Tahap 6: Profil Akun & Keluar (Logout)

1. Klik menu **Profil Akun** (`/akun`) di sidebar kiri bila perlu mengubah nama pemilik, nomor telepon, atau kata sandi (dilengkapi ikon lihat/sembunyikan sandi).
2. Setelah selesai, klik tombol merah **Keluar** di sudut kiri bawah sidebar untuk keluar dari akun dengan aman.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 9. Halaman Profil Akun & Tombol Keluar Pemilik UMKM**
> - **Link akses:** `https://desa-babakanmulya.id/akun`
> - **Deskripsi:** Halaman ubah profil dan kata sandi pemilik UMKM beserta tombol Keluar di bagian bawah sidebar kiri.
