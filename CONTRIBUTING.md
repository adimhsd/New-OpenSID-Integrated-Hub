# Panduan Kontribusi

Kontribusi perbaikan bug, dokumentasi, dan peningkatan aksesibilitas sangat diterima.

## Persyaratan Lokal

- PHP `>= 8.3` dengan ekstensi `pdo_mysql`, `pdo_sqlite`, `gd`, `mbstring`, `intl`, `zip`
- Composer `2.x`
- Node.js `>= 20` & npm
- MySQL 8 / MariaDB 10.11+ (opsional saat menjalankan PHPUnit yang memakai SQLite `:memory:`)

## Setup Pengembangan

```bash
composer install
cp .env.example .env
php artisan key:generate
# Sesuaikan DB_* pada .env
php artisan migrate --seed
npm install
npm run dev
```

## Standar Sebelum Mengirim Pull Request

Jalankan seluruh pemeriksaan berikut dan pastikan tidak ada error:

```bash
npx tsc --noEmit
npm run build
php artisan test
```

- Jaga kompatibilitas *shared hosting* cPanel: hindari dependensi yang memerlukan Node.js SSR daemon, headless Chromium, atau `symlink()`.
- Jaga kontrak aksesibilitas UI (`resources/js/**/*.tsx`): setiap tombol ikon dan kontrol pencarian/filter wajib memiliki `aria-label` atau `<label>`, gunakan ikon SVG `lucide-react` (bukan emoji).
- Folder `.agents/skills/` dan `AGENTS.md` disertakan sebagai panduan kerja opsional bagi kontributor yang menggunakan AI coding agent.
