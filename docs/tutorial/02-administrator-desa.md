# Panduan Penggunaan — Administrator Desa / Operator (`village_admin`)

**Akun Seeder Demo:**
- **Username:** `admindesa`
- **Email:** `admin@desa-babakanmulya.id`
- **Password Demo:** `password123` *(khusus lokal; wajib diganti di server produksi)*
- **Hak Akses:** Mengelola seluruh data operasional desa (Pemerintahan, Kependudukan SID, Transparansi, Layanan Surat, CMS Publik, dan Moderasi Ekonomi Desa). *Tidak memiliki akses ke menu Manajemen Pengguna (`/admin/pengguna`) maupun workspace privat BUMDes/KDMP/UMKM.*

---

## Tahap 1: Login & Ringkasan Dashboard

1. Kunjungi halaman login di `https://desa-babakanmulya.id/login`.
2. Masukkan `admindesa` atau `admin@desa-babakanmulya.id` pada kolom **Email atau Username**.
3. Masukkan kata sandi pada kolom **Kata Sandi** (klik ikon mata untuk memeriksa ketikan bila perlu).
4. Klik **Masuk**. Anda akan diarahkan ke **Ringkasan Dashboard** (`/admin`).
5. Periksa panel **Kesiapan Profil Desa** untuk memastikan seluruh informasi dasar desa sudah bertanda *Lengkap*.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 1. Halaman Login Administrator Desa**
> - **Link akses:** `https://desa-babakanmulya.id/login`
> - **Deskripsi:** Formulir masuk sistem dengan input Email/Username, Kata Sandi berikon lihat sandi, dan tombol Masuk.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 2. Ringkasan Dashboard Administrator Desa**
> - **Link akses:** `https://desa-babakanmulya.id/admin`
> - **Deskripsi:** Ringkasan jumlah wilayah, berita/SOTK, dokumen PPID, pengaduan aktif, checklist Kesiapan Profil Desa, dan distribusi akun.

---

## Tahap 2: Kelompok Menu Pemerintahan

### 2.1 Identitas Desa
1. Klik **Identitas Desa** di sidebar kiri.
2. Lengkapi empat bagian utama:
   - **Identitas Dasar & Logo:** Nama desa, kode desa, kode pos, sebutan desa (*Desa/Nagari/Kelurahan*), sebutan kepala desa, sebutan wilayah dusun, nama kepala desa, serta unggah **Logo Resmi Desa** (favicon & ikon PWA tetap memakai ikon default sistem).
   - **Wilayah Administratif Atasan:** Nama & kode kecamatan, kabupaten, provinsi, nama camat, dan NIP camat.
   - **Kontak, Lokasi & Profil Publik:** Alamat kantor, email, telepon, nomor WhatsApp desa, website, tautan **Google Maps Kantor Desa**, tautan **Google Maps Area Desa** (menerima `share.google`, `maps.app.goo.gl`, `google.com/maps`, kode `<iframe>`, atau `lat, lng`), visi, misi, tentang desa, dan tautan media sosial desa.
   - **Slider Foto Beranda (Maksimal 3 Foto):** Unggah hingga 3 foto kondisi/unggulan desa beserta judul dan keterangan singkat. Foto akan tampil otomatis berganti tiap 3 detik di halaman beranda (`/`).
3. Klik tombol **Simpan Identitas Desa**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 3. Halaman Pengaturan Identitas Desa, Google Maps & Slider Beranda**
> - **Link akses:** `https://desa-babakanmulya.id/admin/identitas-desa`
> - **Deskripsi:** Formulir lengkap identitas desa, wilayah atasan, input tautan Google Maps kantor/area desa, serta 3 slot unggah foto slider beranda.

### 2.2 Wilayah Administratif (Dusun / RW / RT)
1. Klik **Wilayah (Dusun/RW/RT)**.
2. Klik **Tambah Dusun** untuk menambah dusun/wilayah baru (nama dusun, nama kepala dusun, urutan).
3. Pada setiap kartu dusun, gunakan tombol tambah **RW** lalu tambah **RT** sesuai struktur wilayah desa Anda.
4. Gunakan tombol **Edit** atau **Hapus** untuk memperbarui data wilayah.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 4. Halaman Wilayah Administratif (Dusun, RW, dan RT)**
> - **Link akses:** `https://desa-babakanmulya.id/admin/wilayah`
> - **Deskripsi:** Daftar hierarki kartu Dusun beserta susunan RW dan RT di dalamnya lengkap dengan tombol tambah, edit, dan hapus.

### 2.3 Perangkat Desa & SOTK
1. Klik **Perangkat Desa**.
2. Klik **Tambah Perangkat**, lalu isi:
   - **Nama Lengkap** dan **Jabatan**.
   - **Unit / Lembaga:** pilih salah satu — *Pemerintah Desa*, *BPD*, *LPM*, *Karang Taruna*, atau *PKK*.
   - **Peran Tanda Tangan Surat:** *Tidak Menandatangani*, *Kepala Desa (Langsung)*, *Sekretaris Desa (a.n.)*, atau *Kasi / Kaur (u.b.)*.
   - NIP, NIAP, Urutan, Pendidikan, Telepon/WA, dan **Foto Profil** (otomatis dikonversi ke WebP).
   - Centang **Aktif & tampil di halaman publik SOTK**.
3. Klik **Simpan**. Data otomatis tampil di bagan struktur organisasi 3 tingkat (`/pemerintahan`).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 5. Halaman Perangkat Desa & SOTK**
> - **Link akses:** `https://desa-babakanmulya.id/admin/perangkat-desa`
> - **Deskripsi:** Tabel daftar perangkat desa & pengurus lembaga (Pemerintah Desa, BPD, LPM, Karang Taruna, PKK) beserta peran penandatanganan surat.

---

## Tahap 3: Kelompok Menu Kependudukan (SID)

### 3.1 Data Induk Penduduk
1. Klik **Data Penduduk**.
2. Gunakan kotak pencarian (NIK/nama) dan filter (jenis kelamin, status hidup, dusun) untuk mencari warga.
3. Klik **Tambah Penduduk** untuk mendaftarkan data warga lengkap (NIK, No. KK, nama, TTL, agama, pendidikan, pekerjaan, status kawin, kewarganegaraan, alamat/wilayah).
4. Gunakan fitur **Unduh Template**, **Impor CSV**, dan **Ekspor CSV** untuk pengolahan data massal.
5. Gunakan tombol **Edit** atau **Hapus** pada tiap baris *(penduduk yang sudah memiliki arsip surat tidak bisa dihapus untuk menjaga integritas data)*.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 6. Halaman Data Induk Penduduk**
> - **Link akses:** `https://desa-babakanmulya.id/admin/kependudukan/penduduk`
> - **Deskripsi:** Tabel data kependudukan lengkap dengan filter pencarian, tombol Tambah Penduduk, Impor CSV, Ekspor CSV, dan Unduh Template.

### 3.2 Kartu Keluarga (KK)
1. Klik **Kartu Keluarga (KK)**.
2. Klik **Tambah KK** untuk membuat data KK baru (No. KK, alamat, wilayah RT/RW/Dusun, kepala keluarga).
3. Kelola anggota keluarga (tambah/keluarkan anggota dengan hubungan dalam keluarga).
4. Gunakan fitur **Pecah KK** apabila ada anggota keluarga yang membentuk KK baru.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 7. Halaman Kartu Keluarga (KK) & Pecah KK**
> - **Link akses:** `https://desa-babakanmulya.id/admin/kependudukan/keluarga`
> - **Deskripsi:** Daftar Kartu Keluarga aktif beserta jumlah anggota, kepala keluarga, dan tombol kelola anggota maupun Pecah KK.

### 3.3 Rumah Tangga (RTM)
1. Klik **Rumah Tangga (RTM)**.
2. Buat data RTM (nomor RTM, kepala rumah tangga, alamat/wilayah) dan kelola anggota lintas-KK yang tinggal dalam satu rumah tangga.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 8. Halaman Rumah Tangga (RTM)**
> - **Link akses:** `https://desa-babakanmulya.id/admin/kependudukan/rumah-tangga`
> - **Deskripsi:** Daftar Rumah Tangga (RTM) beserta tombol tambah RTM dan pengelolaan anggota rumah tangga.

### 3.4 Kelompok Warga
1. Klik **Kelompok Warga**.
2. Tambahkan kelompok masyarakat (mis. kelompok tani, PKK, karang taruna, posyandu), tentukan ketua, dan kelola daftar anggota kelompok.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 9. Halaman Kelompok Masyarakat**
> - **Link akses:** `https://desa-babakanmulya.id/admin/kependudukan/kelompok`
> - **Deskripsi:** Daftar kelompok masyarakat desa beserta kategori, ketua, jumlah anggota, dan tombol pengelolaan anggota.

### 3.5 Mutasi & Peristiwa Penduduk
1. Klik **Mutasi & Peristiwa**.
2. Catat peristiwa kependudukan melalui tombol yang tersedia:
   - **Lahir / Datang** untuk menambahkan penduduk baru sekaligus log mutasi.
   - **Mati / Pindah / Hilang** untuk memindahkan status penduduk keluar dari daftar penduduk hidup (terproteksi dari *double-mutation*).
   - **Pulihkan** untuk mengaktifkan kembali penduduk bila terjadi kekeliruan input.
3. Pantau **Laporan Bulanan Kependudukan** (awal bulan, lahir, datang, mati, pindah, hilang, dan akhir bulan) setara format OpenSID.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 10. Halaman Mutasi & Laporan Bulanan Kependudukan**
> - **Link akses:** `https://desa-babakanmulya.id/admin/kependudukan/mutasi`
> - **Deskripsi:** Log peristiwa mutasi penduduk, tombol pencatatan lahir/datang/mati/pindah/hilang, dan tabel rekap laporan bulanan kependudukan.

---

## Tahap 4: Kelompok Menu Statistik & Transparansi

### 4.1 Statistik Publik
1. Klik **Statistik Publik** (`/statistik`) untuk meninjau hasil agregasi otomatis 9 kategori (jenis kelamin, rentang usia, pendidikan, pekerjaan, agama, status perkawinan, golongan darah, kewarganegaraan, dan **DPT**).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 11. Halaman Statistik Demografi Publik**
> - **Link akses:** `https://desa-babakanmulya.id/statistik`
> - **Deskripsi:** Ringkasan demografi real-time, jumlah penduduk/KK/DPT, dan tabel distribusi berdasarkan kategori yang dipilih.

### 4.2 Transparansi APBDes
1. Klik **APBDes**.
2. Pilih tahun anggaran atau klik **Tambah Pos Anggaran**.
3. Isi jenis (*Pendapatan*, *Belanja*, atau *Pembiayaan*), kode rekening, uraian bidang/kegiatan, nominal **Anggaran**, dan **Realisasi**, lalu klik **Simpan**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 12. Halaman Kelola Transparansi APBDes**
> - **Link akses:** `https://desa-babakanmulya.id/admin/apbdes`
> - **Deskripsi:** Ringkasan total pendapatan, belanja, pembiayaan, serta tabel pos anggaran dan realisasi per tahun anggaran.

### 4.3 Pembangunan Desa
1. Klik **Pembangunan**.
2. Klik **Tambah Proyek** untuk mencatat nama kegiatan, tahun, sumber dana, pagu anggaran, lokasi/dusun, pelaksana, tanggal mulai/selesai, persentase progres (0–100%), serta koordinat *latitude/longitude* untuk peta Leaflet GIS.
3. Unggah **Foto Progres** proyek pada tombol kelola foto.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 13. Halaman Kelola Proyek Pembangunan Desa**
> - **Link akses:** `https://desa-babakanmulya.id/admin/pembangunan`
> - **Deskripsi:** Tabel daftar proyek pembangunan lengkap dengan persentase progres, anggaran, status publikasi, dan tombol unggah foto progres.

### 4.4 Program Bantuan Sosial
1. Klik **Bantuan Sosial**.
2. Klik **Tambah Program** dan pilih sasaran penerima (*Penduduk*, *Keluarga*, *RTM*, atau *Kelompok*).
3. Klik tombol kelola penerima pada baris program untuk menambah atau menghapus daftar penerima bantuan.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 14. Halaman Program Bantuan Sosial & Penerima**
> - **Link akses:** `https://desa-babakanmulya.id/admin/bantuan`
> - **Deskripsi:** Daftar program bantuan sosial desa beserta jenis sasaran, periode tahun, dan jumlah penerima.

---

## Tahap 5: Kelompok Menu Layanan Surat Digital

### 5.1 Format & Template Surat
1. Klik **Format Surat**.
2. Tersedia 4 format bawaan (*SK Domisili*, *SK Usaha*, *SK Tidak Mampu*, *Pengantar SKCK*) yang dapat diubah atau ditambah.
3. Atur **Nama Surat**, **Kode Klasifikasi**, **Template HTML** (mendukung placeholder otomatis seperti `[nama]`, `[nik]`, `[alamat]`, `[keperluan]`), **Daftar Persyaratan**, **Kolom Tambahan**, dan opsi aktif di **Layanan Mandiri**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 15. Halaman Format & Template Surat**
> - **Link akses:** `https://desa-babakanmulya.id/admin/layanan-surat/format`
> - **Deskripsi:** Daftar jenis/format surat beserta kode klasifikasi, status Layanan Mandiri, dan tombol tambah/edit template surat.

### 5.2 Permohonan & Arsip Surat
1. Klik **Permohonan & Arsip**.
2. Untuk **membuat surat baru langsung dari operator**: klik **Buat Surat**, pilih jenis surat, pilih penduduk, isi keperluan (dan kolom tambahan bila ada), lalu simpan.
3. Untuk **memproses permohonan dari warga (Layanan Mandiri)**:
   - Klik **Verifikasi** (dan periksa lampiran bila warga mengunggah berkas).
   - Klik **Terbitkan**, pilih **Pejabat Penandatangan** (*Kepala Desa*, *a.n. Sekdes*, atau *u.b. Kasi/Kaur*). Sistem otomatis membuat **nomor surat tahunan anti-duplikat** dan **QR Code verifikasi**.
   - Bila syarat belum lengkap, klik **Tolak** dan sertakan alasan penolakan.
4. Klik tombol **PDF** untuk mengunduh/mencetak surat resmi.
5. Gunakan tombol **Atur / Reset PIN Mandiri** untuk membuat atau mereset PIN login `/layanan-mandiri` bagi warga.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 16. Halaman Layanan Surat Digital (Permohonan & Arsip)**
> - **Link akses:** `https://desa-babakanmulya.id/admin/layanan-surat`
> - **Deskripsi:** Daftar permohonan dan arsip surat lengkap dengan status (*Diajukan*, *Diverifikasi*, *Terbit*, *Ditolak*), tombol buat surat, verifikasi/terbitkan, unduh PDF, dan reset PIN Mandiri.

---

## Tahap 6: Kelompok Menu Portal & CMS Publik

### 6.1 Berita & Artikel Desa
1. Klik **Berita & Artikel**.
2. Kelola kategori berita terlebih dahulu bila diperlukan.
3. Klik **Tambah Berita**, isi judul, kategori, ringkasan, isi berita, unggah gambar sampul (WebP), tandai **Unggulan** bila perlu, dan centang **Terbitkan**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 17. Halaman Kelola Berita & Artikel Desa**
> - **Link akses:** `https://desa-babakanmulya.id/admin/berita`
> - **Deskripsi:** Tabel daftar berita/artikel dengan status terbit, kategori, jumlah tayang, dan tombol tambah/edit/hapus.

### 6.2 Agenda Kegiatan
1. Klik **Agenda Kegiatan**.
2. Klik **Tambah Agenda**, isi judul, waktu mulai/selesai, lokasi, penyelenggara, deskripsi, dan status publikasi.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 18. Halaman Kelola Agenda Kegiatan Desa**
> - **Link akses:** `https://desa-babakanmulya.id/admin/agenda`
> - **Deskripsi:** Daftar jadwal kegiatan desa beserta tanggal pelaksanaan, lokasi, dan status tayang.

### 6.3 Galeri Dokumentasi
1. Klik **Galeri Foto**.
2. Klik **Tambah Foto**, isi judul, nama album, tanggal kegiatan, keterangan, dan unggah file foto (otomatis dikonversi ke WebP).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 19. Halaman Kelola Galeri Dokumentasi**
> - **Link akses:** `https://desa-babakanmulya.id/admin/galeri`
> - **Deskripsi:** Grid koleksi foto dokumentasi kegiatan desa dikelompokkan berdasarkan album.

### 6.4 Dokumen Publik & PPID
1. Klik **Dokumen PPID**.
2. Klik **Tambah Dokumen**, isi judul, nomor dokumen, tahun, jenis dokumen, file lampiran, dan pilih **Klasifikasi PPID**:
   - *Berkala*, *Serta Merta*, atau *Setiap Saat* → tampil & dapat diunduh publik.
   - *Dikecualikan* → terlindungi (hanya dapat dilihat dan diunduh admin).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 20. Halaman Kelola Dokumen Publik & PPID**
> - **Link akses:** `https://desa-babakanmulya.id/admin/dokumen`
> - **Deskripsi:** Daftar dokumen PPID beserta kategori klasifikasi, tahun, jumlah unduhan, dan tombol unggah dokumen baru.

### 6.5 Pengaduan Warga
1. Klik **Pengaduan Warga**.
2. Tinjau pesan yang masuk (di sisi admin nomor HP dan informasi pengirim terlihat untuk tindak lanjut).
3. Klik **Tindak Lanjut**, ubah status (*Menunggu* / *Diproses* / *Selesai* / *Ditolak*), ketik **Tanggapan Admin**, dan centang **Tampilkan ke publik** bila layak dipublikasikan (NIK & nomor HP tetap otomatis disembunyikan di halaman publik).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 21. Halaman Kelola Pengaduan Warga**
> - **Link akses:** `https://desa-babakanmulya.id/admin/pengaduan`
> - **Deskripsi:** Tabel daftar laporan/aspirasi warga lengkap dengan kode tiket, status penanganan, dan tombol tindak lanjut.

---

## Tahap 7: Kelompok Menu Ekonomi Desa (Moderasi)

### 7.1 Verifikasi Usaha (UMKM, BUMDes & KDMP)
1. Klik **Verifikasi Usaha**.
2. Gunakan filter kanal (*Pasar UMKM*, *BUMDes*, *KDMP*) dan status (*Menunggu Verifikasi*, *Terverifikasi*, *Ditolak*, *Ditangguhkan*).
3. Klik tombol **Verifikasi** pada usaha UMKM baru untuk memeriksa pemilik, alamat, nomor WhatsApp, tautan **Media Sosial**, dan deskripsi usaha.
4. Pilih keputusan verifikasi (sertakan alasan jika ditolak/ditangguhkan), lalu klik **Simpan Keputusan**.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 22. Halaman Verifikasi Usaha & Modal Keputusan**
> - **Link akses:** `https://desa-babakanmulya.id/admin/ekonomi/usaha`
> - **Deskripsi:** Daftar usaha UMKM/BUMDes/KDMP beserta jumlah produk, kontak WhatsApp, tautan media sosial, status verifikasi, dan tombol Verifikasi.

### 7.2 Moderasi Produk & Produk Unggulan
1. Klik **Moderasi Produk**.
2. Tinjau produk baru atau produk yang baru saja diedit oleh pelaku UMKM.
3. Klik **Moderasi** untuk **Menyetujui** atau **Menolak** (dengan alasan), serta aktifkan tanda **Produk Unggulan** agar tampil di posisi teratas dan halaman beranda.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 23. Halaman Moderasi & Produk Unggulan**
> - **Link akses:** `https://desa-babakanmulya.id/admin/ekonomi/produk`
> - **Deskripsi:** Tabel daftar produk lintas kanal beserta status moderasi, tombol Setujui/Tolak, dan sakelar Produk Unggulan.

### 7.3 Kategori Produk
1. Klik **Kategori Produk** untuk menambah, mengurutkan, mengedit, atau menghapus kategori katalog (mis. *Kuliner & Olahan Pangan*, *Pertanian*, *Kerajinan*, *Sembako*).

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 24. Halaman Kelola Kategori Produk**
> - **Link akses:** `https://desa-babakanmulya.id/admin/ekonomi/kategori`
> - **Deskripsi:** Tabel kategori produk ekonomi desa lengkap dengan urutan tampil, jumlah produk, dan tombol tambah/edit/hapus.

---

## Tahap 8: Profil Akun & Keluar (Logout)

1. Klik **Profil Akun** (`/akun`) pada kelompok menu **Sistem** bila ingin memperbarui nama, nomor HP, atau kata sandi (tersedia ikon lihat/sembunyikan kata sandi).
2. Setelah selesai bertugas, klik tombol merah **Keluar** di sudut kiri bawah sidebar untuk menutup sesi dengan aman.

> **[TEMPEL SCREENSHOT DI SINI]**
>
> **Gambar 25. Halaman Profil Akun & Tombol Keluar**
> - **Link akses:** `https://desa-babakanmulya.id/akun`
> - **Deskripsi:** Halaman pengaturan profil dan ubah kata sandi Administrator Desa beserta tombol Keluar di bagian bawah sidebar kiri.
