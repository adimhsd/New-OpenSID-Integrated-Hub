#!/usr/bin/env bash
set -euo pipefail

# Membangun arsip rilis siap unggah ke cPanel Shared Hosting (tanpa perlu Node.js di server).
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="$ROOT_DIR/dist"
OUT_ZIP="$OUT_DIR/cpanel-release.zip"
STAGE_DIR="$(mktemp -d)"

cleanup() {
    rm -rf "$STAGE_DIR"
}
trap cleanup EXIT

cd "$ROOT_DIR"
echo "==> Build aset frontend produksi (Vite)..."
npm run build

echo "==> Ekspor kode bersih dari Git HEAD ke staging..."
mkdir -p "$STAGE_DIR/desa-app" "$STAGE_DIR/public_html"
git archive HEAD | tar -x -C "$STAGE_DIR/desa-app"

echo "==> Salin hasil build Vite ke public_html & desa-app/public..."
mkdir -p "$STAGE_DIR/desa-app/public/build"
cp -a "$ROOT_DIR/public/build/." "$STAGE_DIR/desa-app/public/build/"

echo "==> Pasang dependensi PHP produksi (tanpa dev)..."
(cd "$STAGE_DIR/desa-app" && COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader --no-interaction)

echo "==> Susun folder public_html terpisah..."
cp -a "$STAGE_DIR/desa-app/public/." "$STAGE_DIR/public_html/"
cp "$ROOT_DIR/deploy/cpanel/public_html.index.php" "$STAGE_DIR/public_html/index.php"
cp "$ROOT_DIR/public/uploads/.htaccess" "$STAGE_DIR/public_html/uploads/.htaccess"

rm -rf "$STAGE_DIR/desa-app/tests" "$STAGE_DIR/desa-app/.agents" "$STAGE_DIR/desa-app/node_modules"

mkdir -p "$OUT_DIR"
rm -f "$OUT_ZIP"
(cd "$STAGE_DIR" && zip -qr "$OUT_ZIP" desa-app public_html)

echo "==> Selesai: $OUT_ZIP ($(du -h "$OUT_ZIP" | cut -f1))"
