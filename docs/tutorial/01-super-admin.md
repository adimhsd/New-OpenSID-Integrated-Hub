# Panduan Penggunaan — Super Admin (`super_admin`)

**Akun Seeder Demo:**
- **Username:** `superadmin`
- **Email:** `superadmin@desa-babakanmulya.id`
- **Password Demo:** `password123` *(khusus lokal; wajib diganti di server produksi)*
- **Hak Akses:** Penuh ke seluruh modul sistem, termasuk **Manajemen Pengguna & Peran** serta seluruh kanal ekonomi (**Pasar UMKM**, **BUMDes**, dan **KDMP**).

---

## Tahap 1: Mengakses Halaman Login & Masuk ke Sistem

1. Buka browser (Chrome, Edge, Firefox, atau Safari) dan kunjungi halaman login.
2. Pada kolom **Email atau Username**, ketik `superadmin` atau `superadmin@desa-babakanmulya.id`.
3. Pada kolom **Kata Sandi**, masukkan kata sandi akun Super Admin.
   - Gunakan ikon mata (**Lihat kata sandi** / **Sembunyikan kata sandi**) di sisi kanan kolom bila ingin memastikan ketikan sudah benar.
4. *(Opsional)* Centang **Ingat saya di perangkat ini** apabila menggunakan komputer pribadi yang aman.
5. Klik tombol **Masuk**. Sistem otomatis mengarahkan Anda ke `/admin`.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 1. Halaman Login Sistem**
> - **Link akses:** `https://desa-babakanmulya.id/login`
> - **Deskripsi:** Tampilan formulir login utama yang berisi kolom Email atau Username, Kata Sandi (dengan tombol ikon lihat sandi), opsi Ingat Saya, tombol Masuk, dan tautan Kembali ke Website Desa.

---

## Tahap 2: Ringkasan Dashboard Admin

Setelah berhasil login, Anda masuk ke halaman **Ringkasan Dashboard**. Di sini terlihat:
- **Kartu Statistik Utama:** Wilayah (Dusun/RW/RT), Berita & SOTK, Dokumen PPID, dan Pengaduan Aktif.
- **Kesiapan Profil Desa:** Daftar periksa kelengkapan Identitas & Kode Desa, Alamat & Kontak Kantor Desa, Visi & Misi, Logo Resmi Desa, serta Struktur Wilayah.
- **Distribusi Pengguna per Peran:** Jumlah akun terdaftar pada masing-masing peran (Super Admin, Administrator Desa, Pemilik UMKM, Pengelola BUMDes, Pengelola KDMP).
- **Menu Sidebar Kiri** lengkap yang dikelompokkan menjadi: *Pemerintahan*, *Kependudukan (SID)*, *Statistik & Transparansi*, *Layanan Surat*, *Portal & CMS Publik*, *Ekonomi Desa*, dan *Sistem*.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 2. Ringkasan Dashboard Super Admin**
> - **Link akses:** `https://desa-babakanmulya.id/admin`
> - **Deskripsi:** Tampilan dashboard utama beserta seluruh kelompok menu sidebar kiri, termasuk menu khusus Super Admin (`Manajemen Pengguna`) dan ketiga menu kanal ekonomi (`Kelola Pasar UMKM`, `Kelola BUMDes`, `Kelola KDMP`).

---

## Tahap 3: Manajemen Pengguna & Peran (Menu Khusus Super Admin)

Menu ini hanya dapat diakses oleh **Super Admin** untuk membuat, memperbarui, menonaktifkan, atau menghapus akun pengelola.

1. Pada sidebar kiri kelompok **Sistem**, klik **Manajemen Pengguna**.
2. Untuk **mencari atau memfilter akun**:
   - Ketik nama, username, email, atau nomor HP pada kotak pencarian **Cari nama / username / email**.
   - Pilih peran pada dropdown filter peran, lalu klik **Filter**.
3. Untuk **menambah pengguna baru**:
   - Klik tombol **Tambah Pengguna**.
   - Isi **Nama Lengkap**, **Username** (huruf/angka/strip/garis bawah, tanpa spasi), **Email**, **No. Telepon / WA** (opsional), **Peran / Role**, **Kata Sandi Awal** (minimal 8 karakter), dan centang **Akun aktif**.
   - Klik **Simpan**.
4. Untuk **mengubah data, peran, atau mereset kata sandi**:
   - Klik ikon pensil (**Edit**) pada baris pengguna.
   - Ubah data yang diperlukan. Kosongkan kolom kata sandi jika tidak ingin mengganti kata sandi.
   - Klik **Simpan**.
5. Untuk **menghapus pengguna**:
   - Klik ikon tempat sampah (**Hapus**) pada baris pengguna, lalu konfirmasi penghapusan.

> **Catatan Keamanan Sistem:**
> - Anda **tidak dapat** menonaktifkan atau menurunkan peran Super Admin milik akun Anda sendiri.
> - Sistem selalu melindungi minimal **1 akun Super Admin aktif** agar tidak bisa dihapus atau dinonaktifkan.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 3. Halaman Manajemen Pengguna & Peran**
> - **Link akses:** `https://desa-babakanmulya.id/admin/pengguna`
> - **Deskripsi:** Tabel daftar pengguna dengan kolom filter peran, kotak pencarian, tombol Tambah Pengguna, serta tombol aksi Edit dan Hapus pada tiap baris.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 4. Modal Tambah / Edit Pengguna**
> - **Link akses:** `https://desa-babakanmulya.id/admin/pengguna` (klik tombol *Tambah Pengguna*)
> - **Deskripsi:** Formulir dialog untuk mendaftarkan atau mengubah akun pengelola lengkap dengan pilihan peran (`super_admin`, `village_admin`, `umkm_owner`, `bumdes_manager`, `kdmp_manager`).

---

## Tahap 4: Mengakses Seluruh Modul Pemerintahan, SID, Transparansi, Surat, & CMS

Super Admin memiliki seluruh hak operasional yang sama dengan **Administrator Desa**. Untuk panduan langkah demi langkah setiap formulir di dalam modul berikut, ikuti dokumen [02-administrator-desa.md](02-administrator-desa.md):

| Kelompok Menu | Menu & Link Akses | Ringkasan Fungsi |
| :--- | :--- | :--- |
| **Pemerintahan** | Identitas Desa (`/admin/identitas-desa`), Wilayah (`/admin/wilayah`), Perangkat Desa (`/admin/perangkat-desa`) | Profil desa, logo, Google Maps kantor/area desa, slider 3 foto beranda, Dusun/RW/RT, dan SOTK 3 tingkat (termasuk BPD, LPM, Karang Taruna, PKK). |
| **Kependudukan (SID)** | Data Penduduk (`/admin/kependudukan/penduduk`), KK (`/admin/kependudukan/keluarga`), RTM (`/admin/kependudukan/rumah-tangga`), Kelompok (`/admin/kependudukan/kelompok`), Mutasi (`/admin/kependudukan/mutasi`) | Data induk warga, impor/ekspor CSV, pecah KK, mutasi Lahir/Mati/Pindah/Datang/Hilang/Pulihkan, dan laporan bulanan. |
| **Statistik & Transparansi** | Statistik Publik (`/statistik`), APBDes (`/admin/apbdes`), Pembangunan (`/admin/pembangunan`), Bantuan Sosial (`/admin/bantuan`) | Rekap demografi & DPT, anggaran desa, proyek pembangunan dengan peta GIS, dan program bantuan 4 sasaran. |
| **Layanan Surat** | Permohonan & Arsip (`/admin/layanan-surat`), Format Surat (`/admin/layanan-surat/format`) | Template surat, verifikasi/terbitkan PDF ber-QR, reset PIN Layanan Mandiri warga. |
| **Portal & CMS Publik** | Berita (`/admin/berita`), Agenda (`/admin/agenda`), Galeri (`/admin/galeri`), Dokumen PPID (`/admin/dokumen`), Pengaduan (`/admin/pengaduan`) | Konten website publik, dokumen PPID (termasuk kategori *dikecualikan*), dan tindak lanjut pengaduan warga. |
| **Moderasi Ekonomi** | Verifikasi Usaha (`/admin/ekonomi/usaha`), Moderasi Produk (`/admin/ekonomi/produk`), Kategori Produk (`/admin/ekonomi/kategori`) | Persetujuan UMKM baru, moderasi produk, penandaan produk unggulan, dan kategori katalog. |

---

## Tahap 5: Akses Lintas-Kanal Ekonomi Desa

Berbeda dari pengelola unit biasa, **Super Admin** dapat membuka dan membantu mengelola ketiga kanal ekonomi sekaligus melalui kelompok menu **Ekonomi Desa** di sidebar kiri:

1. **Kelola Pasar UMKM** (`/pasar-umkm/kelola`) — mengelola etalase dan produk unit UMKM (jika Super Admin perlu melakukan pengecekan/pendampingan).
2. **Kelola BUMDes** (`/bumdes/kelola`) — mengelola profil resmi, logo, foto sampul, media sosial, pin Google Maps, dan katalog produk BUMDes.
3. **Kelola KDMP** (`/kdmp/kelola`) — mengelola profil resmi dan katalog produk Koperasi Desa Merah Putih (KDMP).

Panduan rinci pengisian tab *Katalog Produk* dan *Profil Usaha & WhatsApp* tersedia pada [03-pengelola-bumdes.md](03-pengelola-bumdes.md) dan [04-pengelola-kdmp.md](04-pengelola-kdmp.md).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 5. Akses Lintas-Kanal Ekonomi Desa (BUMDes / KDMP / UMKM)**
> - **Link akses:** `https://desa-babakanmulya.id/bumdes/kelola` *(atau `/kdmp/kelola`)*
> - **Deskripsi:** Tampilan workspace pengelolaan katalog produk dan profil usaha resmi yang dapat diakses langsung oleh Super Admin.

---

## Tahap 6: Mengatur Profil Akun & Mengubah Kata Sandi

1. Pada sidebar kiri kelompok **Sistem**, klik **Profil Akun** (`/akun`).
2. Anda dapat memperbarui **Nama Lengkap** dan **Nomor WhatsApp / Telepon**. *(Username dan email tampil sebagai informasi akun).*
3. Untuk mengganti kata sandi pada bagian **Ubah Kata Sandi (Opsional)**:
   - Isi **Kata Sandi Saat Ini**.
   - Isi **Kata Sandi Baru** (minimal 8 karakter) dan **Konfirmasi Kata Sandi Baru**.
   - Klik ikon mata pada masing-masing kolom untuk memastikan kata sandi sudah benar.
4. Klik tombol **Simpan Perubahan**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 6. Halaman Profil Akun & Ubah Kata Sandi**
> - **Link akses:** `https://desa-babakanmulya.id/akun`
> - **Deskripsi:** Formulir pengaturan profil pengguna yang sedang login beserta bagian ubah kata sandi lengkap dengan tombol ikon lihat sandi.

---

## Tahap 7: Melihat Website Publik & Keluar (Logout)

1. *(Opsional)* Klik **Lihat Website Desa** di bagian bawah sidebar kiri untuk memeriksa tampilan halaman publik (`/`).
2. Saat selesai bekerja, klik tombol merah **Keluar** di sudut kiri bawah sidebar.
3. Sesi login berakhir dengan aman dan sistem mengembalikan Anda ke halaman beranda (`/`).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 7. Tombol Lihat Website Desa & Keluar (Logout) pada Sidebar**
> - **Link akses:** `https://desa-babakanmulya.id/admin` *(bagian bawah sidebar kiri)*
> - **Deskripsi:** Tampilan bagian bawah panel navigasi kiri yang memuat tautan Lihat Website Desa dan tombol Keluar untuk mengakhiri sesi dengan aman.
