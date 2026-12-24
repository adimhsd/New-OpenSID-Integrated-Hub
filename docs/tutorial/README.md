# Indeks Panduan Penggunaan (Tutorial) — OpenSID Integrated Hub

Folder ini berisi panduan penggunaan lengkap per peran (*role*) berdasarkan akun awal pada `DatabaseSeeder.php` dan `LetterServiceSeeder.php`. Setiap file disusun berurutan mulai dari **akses Login**, seluruh **menu yang dapat diakses**, **Profil Akun**, hingga **Logout**, lengkap dengan **placeholder caption gambar** (`Gambar 1`, `Gambar 2`, dst.) agar mudah ditempel tangkapan layar (*screenshot*) secara manual ke dokumen Microsoft Word (`.docx`).

> **Catatan Kredensial Demo Lokal:**
> Kata sandi default di bawah ini (`password123` dan PIN `123456`) hanya berlaku untuk **data seeder demo lokal**. Pada server produksi/live, segera ganti seluruh kata sandi dan PIN warga dengan kombinasi kuat dan jangan bagikan di dokumen publik.

---

## Daftar File Tutorial

| No | File Tutorial | Peran (*Role*) | Username / Email Seeder Demo | Password / PIN Demo | Halaman Awal Setelah Login |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | [01-super-admin.md](01-super-admin.md) | **Super Admin** | `superadmin` / `superadmin@desa-babakanmulya.id` | `password123` | `/admin` |
| 2 | [02-administrator-desa.md](02-administrator-desa.md) | **Administrator Desa** | `admindesa` / `admin@desa-babakanmulya.id` | `password123` | `/admin` |
| 3 | [03-pengelola-bumdes.md](03-pengelola-bumdes.md) | **Pengelola BUMDes** | `bumdes` / `bumdes@desa-babakanmulya.id` | `password123` | `/bumdes/kelola` |
| 4 | [04-pengelola-kdmp.md](04-pengelola-kdmp.md) | **Pengelola KDMP** | `kdmp` / `kdmp@desa-babakanmulya.id` | `password123` | `/kdmp/kelola` |
| 5 | [05-pemilik-umkm.md](05-pemilik-umkm.md) | **Pemilik UMKM** | `pelapak1` / `umkm@desa-babakanmulya.id` *(atau daftar mandiri)* | `password123` | `/pasar-umkm/kelola` |
| 6 | [06-warga-layanan-mandiri-dan-publik.md](06-warga-layanan-mandiri-dan-publik.md) | **Pengunjung Publik & Warga Mandiri** | Tanpa login (publik) / NIK `3208101204780001` (Mandiri) | PIN `123456` | `/` atau `/layanan-mandiri` |

---

## Cara Menyusun Screenshot ke Microsoft Word (`.docx`)

1. Buka file `.md` yang ingin dijadikan buku panduan menggunakan editor Markdown (VS Code, Typora, Obsidian) atau salin isinya langsung ke Microsoft Word.
2. Pada setiap kotak bertanda **`[TEMPEL SCREENSHOT DI SINI]`**, buka **Link akses** yang tercantum di browser (gunakan akun yang sesuai).
3. Ambil tangkapan layar (*screenshot*) sesuai bagian yang dijelaskan pada poin **Deskripsi** (disarankan ukuran layar desktop `1366×768` atau `1920×1080`, dan ukuran mobile untuk bagian PWA/responsif).
4. Tempel gambar tepat di atas baris **Gambar X. ...** agar caption berada rapi di bawah gambar (standar penulisan dokumen `.docx`).
5. Hapus tulisan `[TEMPEL SCREENSHOT DI SINI]` setelah gambar ditempel.

> **Tips:** Bila situs dijalankan pada domain desa lain, ganti `https://desa-babakanmulya.id` dengan domain desa Anda sendiri.
