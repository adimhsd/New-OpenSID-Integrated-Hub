# Panduan Penggunaan — Pengelola BUMDes (`bumdes_manager`)

**Akun Seeder Demo:**
- **Username:** `bumdes`
- **Email:** `bumdes@desa-babakanmulya.id`
- **Password Demo:** `password123` *(khusus lokal; wajib diganti di server produksi)*
- **Hak Akses:** Terisolasi khusus untuk mengelola profil dan katalog produk resmi **BUMDes** di `/bumdes/kelola` serta **Profil Akun** (`/akun`). *Tidak dapat mengakses panel `/admin`, `/pasar-umkm/kelola`, maupun `/kdmp/kelola`.*

---

## Tahap 1: Login ke Sistem

1. Kunjungi halaman login di `https://desa-babakanmulya.id/login`.
2. Pada kolom **Email atau Username**, ketik `bumdes` atau `bumdes@desa-babakanmulya.id`.
3. Pada kolom **Kata Sandi**, masukkan kata sandi akun Pengelola BUMDes (klik ikon mata bila ingin memastikan ketikan benar).
4. Klik **Masuk**. Sistem otomatis mengarahkan Anda ke dashboard **Kelola BUMDes** (`/bumdes/kelola`).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 1. Halaman Login Pengelola BUMDes**
> - **Link akses:** `https://desa-babakanmulya.id/login`
> - **Deskripsi:** Formulir login utama dengan input Email/Username, Kata Sandi (dengan tombol ikon lihat sandi), dan tombol Masuk.

---

## Tahap 2: Mengenal Dashboard Kelola BUMDes

Pada halaman **Kelola BUMDes**, terdapat:
- **4 Kartu Ringkasan Statistik:** Total Produk, Produk Tayang, Produk Unggulan, dan **Klik Pesan WA** (mengukur minat pembeli yang mengklik tombol pesan WhatsApp).
- **2 Tab Pengelolaan Utama:** **Katalog Produk** dan **Profil Usaha & WhatsApp**.
- **Tombol Etalase Publik:** membuka halaman katalog resmi `/bumdes` sebagaimana dilihat pengunjung.
- **Tombol Tambah Produk:** membuka formulir penambahan produk baru.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 2. Dashboard Kelola BUMDes**
> - **Link akses:** `https://desa-babakanmulya.id/bumdes/kelola`
> - **Deskripsi:** Halaman utama pengelolaan BUMDes yang menampilkan 4 kartu statistik (termasuk Klik Pesan WA), tab Katalog Produk & Profil Usaha, serta sidebar navigasi khusus Pengelola BUMDes.

---

## Tahap 3: Melengkapi Profil Usaha, Foto Sampul, Media Sosial & Pin Google Maps

1. Klik tab **Profil Usaha & WhatsApp**.
2. Lengkapi data unit usaha BUMDes:
   - **Nama Usaha / Unit** *(wajib)* dan **Nama Pemilik / Pengurus**.
   - **Nomor WhatsApp Pemesanan** *(wajib)* — pastikan nomor aktif karena seluruh klik tombol *Pesan via WhatsApp* diarahkan ke nomor ini.
   - **Wilayah Dusun** dan **Alamat Lengkap**.
   - **Media Sosial Usaha (Opsional)** — cukup 1 tautan akun resmi (mis. Instagram, TikTok, Facebook, YouTube, Threads, atau X). Label tombol akan dikenali otomatis oleh sistem.
   - **Deskripsi Usaha** — jelaskan profil singkat unit usaha BUMDes dan keunggulan layanannya.
   - **Pin Lokasi Google Maps (Opsional)** — buka Google Maps, arahkan pin ke lokasi kantor/toko BUMDes, klik *Bagikan → Salin tautan*, lalu tempel di kolom ini. Bila sudah tersimpan, akan muncul tautan **Lihat pin lokasi tersimpan di Google Maps**.
   - **Logo / Foto Usaha** dan **Foto Sampul (Opsional)** — pratinjau gambar saat ini tampil di atas tombol pilih file. Foto akan otomatis dikonversi ke format WebP dan foto sampul tampil sebagai banner pada halaman publik `/bumdes`.
3. Klik tombol **Simpan Profil Usaha**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 3. Tab Profil Usaha & WhatsApp BUMDes**
> - **Link akses:** `https://desa-babakanmulya.id/bumdes/kelola` *(klik tab Profil Usaha & WhatsApp)*
> - **Deskripsi:** Formulir profil resmi BUMDes yang berisi nomor WA, media sosial opsional, pin lokasi Google Maps, pratinjau Logo dan Foto Sampul, serta tombol Simpan Profil Usaha.

---

## Tahap 4: Mengelola Katalog Produk BUMDes

> **Catatan:** Produk yang ditambahkan atau diperbarui oleh **Pengelola BUMDes** bersifat **langsung tayang** (*auto-approve*) karena dikelola oleh unit usaha resmi desa.

### 4.1 Menambah Produk Baru
1. Kembali ke tab **Katalog Produk**, lalu klik **Tambah Produk**.
2. Isi formulir pada dialog:
   - **Nama Produk** *(wajib)*, **Kategori**, dan **Satuan** (mis. `kg`, `pack`, `pcs`, `paket`).
   - **Harga (Rp)** *(wajib)*, **Harga Promo (Opsional)**, dan **Perkiraan Stok**.
   - **Status Ketersediaan:** *Tersedia*, *Stok Terbatas*, *Pre-Order*, atau *Habis*.
   - **Deskripsi Produk:** tuliskan detail produk, komposisi, ukuran, atau ketentuan pemesanan.
   - **Unggah Foto Produk (Maks. 4 Foto):** otomatis dikonversi ke WebP.
   - Centang **Aktifkan produk ini**.
3. Klik **Simpan Produk**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 4. Dialog Tambah / Edit Produk BUMDes**
> - **Link akses:** `https://desa-babakanmulya.id/bumdes/kelola` *(klik tombol Tambah Produk)*
> - **Deskripsi:** Modal formulir produk baru lengkap dengan kategori, satuan, harga/promo, stok, ketersediaan, unggah hingga 4 foto, dan tombol Simpan Produk.

### 4.2 Mengubah Ketersediaan Cepat, Edit, dan Hapus Produk
- **Ubah ketersediaan cepat:** langsung ganti pilihan pada dropdown kolom **Ketersediaan** di tabel tanpa membuka modal edit.
- **Edit produk:** klik ikon pensil (**Edit**), ubah data atau hapus/tambah foto lama, lalu simpan.
- **Hapus produk:** klik ikon tempat sampah (**Hapus**) dan konfirmasi penghapusan.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 5. Tabel Katalog Produk BUMDes**
> - **Link akses:** `https://desa-babakanmulya.id/bumdes/kelola` *(tab Katalog Produk)*
> - **Deskripsi:** Daftar produk BUMDes lengkap dengan foto, harga, dropdown ketersediaan cepat, status moderasi Disetujui, jumlah Klik WA, serta tombol Edit dan Hapus.

---

## Tahap 5: Memeriksa Etalase Publik & Uji Tombol WhatsApp

1. Klik tombol **Etalase Publik** (atau buka `https://desa-babakanmulya.id/bumdes`).
2. Pastikan banner foto sampul, tombol **Hubungi Pengelola** (WhatsApp), tautan **Media Sosial**, dan tombol **Lokasi Peta** tampil sesuai data yang diisi.
3. Klik salah satu produk untuk membuka halaman detail produk (`/bumdes/produk/{slug}`) dan uji klik **Pesan via WhatsApp** untuk memastikan pesan otomatis mengarah ke nomor WA BUMDes yang benar.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 6. Halaman Etalase Publik BUMDes**
> - **Link akses:** `https://desa-babakanmulya.id/bumdes`
> - **Deskripsi:** Tampilan publik katalog BUMDes yang dilihat warga lengkap dengan banner sampul, tombol Hubungi Pengelola, filter kategori, dan kartu produk.

---

## Tahap 6: Profil Akun & Keluar (Logout)

1. Klik **Profil Akun** (`/akun`) di sidebar kiri bila ingin mengubah nama, nomor telepon, atau kata sandi (tersedia ikon lihat/sembunyikan sandi).
2. Setelah selesai mengelola katalog, klik tombol merah **Keluar** di sudut kiri bawah sidebar untuk keluar dari sistem.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 7. Halaman Profil Akun & Tombol Keluar Pengelola BUMDes**
> - **Link akses:** `https://desa-babakanmulya.id/akun`
> - **Deskripsi:** Formulir ubah profil dan kata sandi akun Pengelola BUMDes beserta tombol Keluar pada bagian bawah sidebar kiri.
