# Panduan Penggunaan — Pengelola KDMP (`kdmp_manager`)

**Koperasi Desa Merah Putih (KDMP)**
**Akun Seeder Demo:**
- **Username:** `kdmp`
- **Email:** `kdmp@desa-babakanmulya.id`
- **Password Demo:** `password123` *(khusus lokal; wajib diganti di server produksi)*
- **Hak Akses:** Terisolasi khusus untuk mengelola profil dan katalog produk resmi **KDMP** di `/kdmp/kelola` serta **Profil Akun** (`/akun`). *Tidak dapat mengakses panel `/admin`, `/pasar-umkm/kelola`, maupun `/bumdes/kelola`.*

---

## Tahap 1: Login ke Sistem

1. Kunjungi halaman login di `https://desa-babakanmulya.id/login`.
2. Pada kolom **Email atau Username**, ketik `kdmp` atau `kdmp@desa-babakanmulya.id`.
3. Pada kolom **Kata Sandi**, masukkan kata sandi akun Pengelola KDMP (klik ikon mata bila ingin memastikan ketikan benar).
4. Klik **Masuk**. Sistem otomatis mengarahkan Anda ke dashboard **Kelola KDMP** (`/kdmp/kelola`).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 1. Halaman Login Pengelola KDMP**
> - **Link akses:** `https://desa-babakanmulya.id/login`
> - **Deskripsi:** Formulir login utama dengan input Email/Username, Kata Sandi (dengan tombol ikon lihat sandi), dan tombol Masuk.

---

## Tahap 2: Mengenal Dashboard Kelola KDMP

Di dalam dashboard **Kelola KDMP**, tersedia:
- **4 Kartu Statistik:** Total Produk, Produk Tayang, Produk Unggulan, dan **Klik Pesan WA** (jumlah klik tombol pemesanan WhatsApp dari pengunjung).
- **Tab Katalog Produk & Tab Profil Usaha & WhatsApp**.
- **Tombol Etalase Publik:** membuka katalog online resmi `/kdmp`.
- **Tombol Tambah Produk:** menambah produk baru ke katalog koperasi.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 2. Dashboard Kelola KDMP (Koperasi Desa Merah Putih)**
> - **Link akses:** `https://desa-babakanmulya.id/kdmp/kelola`
> - **Deskripsi:** Tampilan dashboard pengelolaan KDMP lengkap dengan 4 kartu statistik, tab navigasi Katalog Produk / Profil Usaha, serta menu sidebar khusus Pengelola KDMP.

---

## Tahap 3: Melengkapi Profil KDMP, Foto Sampul, Media Sosial & Pin Google Maps

1. Klik tab **Profil Usaha & WhatsApp**.
2. Perbarui informasi resmi Koperasi Desa Merah Putih:
   - **Nama Usaha / Unit** *(wajib)* dan **Nama Pemilik / Pengurus**.
   - **Nomor WhatsApp Pemesanan** *(wajib)* — nomor aktif penerima pesan pesanan produk koperasi.
   - **Wilayah Dusun** dan **Alamat Lengkap**.
   - **Media Sosial Usaha (Opsional)** — cukup 1 tautan akun resmi (Instagram, TikTok, Facebook, YouTube, Threads, atau X). Label tombol terdeteksi otomatis.
   - **Deskripsi Usaha** — deskripsi layanan, jam operasional, atau syarat pembelian anggota/umum.
   - **Pin Lokasi Google Maps (Opsional)** — tempel tautan dari tombol *Bagikan → Salin tautan* di Google Maps. Tautan **Lihat pin lokasi tersimpan di Google Maps** akan muncul setelah disimpan.
   - **Logo / Foto Usaha** dan **Foto Sampul (Opsional)** — pratinjau gambar saat ini tampil di atas input file; foto dikonversi otomatis ke WebP dan foto sampul ditampilkan sebagai banner utama di `/kdmp`.
3. Klik tombol **Simpan Profil Usaha**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 3. Tab Profil Usaha & WhatsApp KDMP**
> - **Link akses:** `https://desa-babakanmulya.id/kdmp/kelola` *(klik tab Profil Usaha & WhatsApp)*
> - **Deskripsi:** Formulir profil resmi KDMP berisi WA pemesanan, tautan media sosial opsional, pin lokasi Google Maps, pratinjau Logo dan Foto Sampul, serta tombol Simpan Profil Usaha.

---

## Tahap 4: Mengelola Katalog Produk KDMP

> **Catatan:** Produk yang diunggah oleh **Pengelola KDMP** bersifat **langsung tayang** (*auto-approve*) karena dikelola langsung oleh koperasi resmi desa.

### 4.1 Menambah Produk Baru
1. Buka tab **Katalog Produk**, lalu klik **Tambah Produk**.
2. Lengkapi data produk:
   - **Nama Produk** *(wajib)*, **Kategori** (mis. *Sembako & Kebutuhan Pokok*), dan **Satuan** (mis. `paket`, `kg`, `karung`, `pcs`).
   - **Harga (Rp)** *(wajib)*, **Harga Promo (Opsional)**, dan **Perkiraan Stok**.
   - **Status Ketersediaan:** *Tersedia*, *Stok Terbatas*, *Pre-Order*, atau *Habis*.
   - **Deskripsi Produk:** isi paket sembako, merek, berat bersih, atau ketentuan pengambilan/pengiriman.
   - **Unggah Foto Produk (Maks. 4 Foto)** — dikonversi otomatis ke WebP.
   - Centang **Aktifkan produk ini**.
3. Klik **Simpan Produk**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 4. Dialog Tambah / Edit Produk KDMP**
> - **Link akses:** `https://desa-babakanmulya.id/kdmp/kelola` *(klik tombol Tambah Produk)*
> - **Deskripsi:** Formulir dialog tambah/edit produk koperasi lengkap dengan pilihan kategori, harga/promo, stok, ketersediaan, dan unggah foto produk.

### 4.2 Ubah Ketersediaan Cepat, Edit & Hapus
- **Dropdown Ketersediaan** di tabel dapat langsung diubah saat stok koperasi menipis/habis.
- **Ikon Pensil (Edit):** memperbarui data harga, stok, atau menghapus/menambah foto produk.
- **Ikon Tempat Sampah (Hapus):** menghapus produk dari katalog setelah konfirmasi.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 5. Tabel Katalog Produk KDMP**
> - **Link akses:** `https://desa-babakanmulya.id/kdmp/kelola` *(tab Katalog Produk)*
> - **Deskripsi:** Daftar produk KDMP beserta harga, dropdown status ketersediaan cepat, status Disetujui, statistik Klik WA, dan tombol aksi Edit/Hapus.

---

## Tahap 5: Memeriksa Etalase Publik & Uji Pemesanan WhatsApp

1. Klik tombol **Etalase Publik** (atau buka `https://desa-babakanmulya.id/kdmp`).
2. Pastikan banner foto sampul, tombol **Hubungi Pengelola**, tautan **Media Sosial**, dan tombol **Lokasi Peta** sudah tampil rapi.
3. Buka salah satu halaman detail produk (`/kdmp/produk/{slug}`) lalu klik **Pesan via WhatsApp** untuk memastikan teks pesanan otomatis menampilkan nama produk, harga, dan *Koperasi Desa Merah Putih*.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 6. Halaman Etalase Publik KDMP**
> - **Link akses:** `https://desa-babakanmulya.id/kdmp`
> - **Deskripsi:** Tampilan publik katalog KDMP dengan banner sampul, tombol Hubungi Pengelola, filter kategori, dan kartu produk koperasi.

---

## Tahap 6: Profil Akun & Keluar (Logout)

1. Klik **Profil Akun** (`/akun`) pada sidebar kiri apabila perlu memperbarui nama, nomor HP, atau kata sandi (tersedia ikon lihat/sembunyikan kata sandi).
2. Setelah selesai bekerja, klik tombol merah **Keluar** di sudut kiri bawah sidebar untuk mengakhiri sesi dengan aman.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 7. Halaman Profil Akun & Tombol Keluar Pengelola KDMP**
> - **Link akses:** `https://desa-babakanmulya.id/akun`
> - **Deskripsi:** Pengaturan profil dan kata sandi akun Pengelola KDMP beserta tombol Keluar di bagian bawah sidebar kiri.
