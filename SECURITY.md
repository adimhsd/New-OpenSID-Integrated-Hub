# Kebijakan Keamanan

Terima kasih telah membantu menjaga keamanan **New OpenSID Integrated Hub**.

## Melaporkan Kerentanan

Jika Anda menemukan celah keamanan (misalnya bypass autentikasi/RBAC, IDOR, XSS, injeksi SQL, atau kebocoran data penduduk/PIN), **mohon jangan membuka issue publik**. Laporkan secara privat melalui fitur **GitHub Security Advisories** pada repositori ini dengan rincian langkah reproduksi dan dampak.

## Praktik Pengamanan Produksi Wajib

- Jangan pernah menjalankan `DatabaseSeeder` (data demo) pada server produksi. Gunakan `ProductionBootstrapSeeder`.
- Pastikan `APP_ENV=production`, `APP_DEBUG=false`, `SESSION_SECURE_COOKIE=true`, dan `APP_KEY` unik di `.env`.
- Segera ganti kata sandi Super Admin awal setelah login pertama.
- Pertahankan pemisahan folder `~/desa-app` (kode inti + `.env` + `storage/app/private`) di luar `~/public_html`, serta pertahankan `public/uploads/.htaccess` untuk memblokir eksekusi skrip di folder unggahan.
- Batasi role `super_admin` dan `village_admin` hanya kepada perangkat desa tepercaya karena template HTML surat dikelola oleh peran tersebut.
