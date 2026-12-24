#!/usr/bin/env bash
set -euo pipefail

# Cron backup harian untuk cPanel (MySQL + media publik + berkas privat)
# Contoh crontab cPanel: 0 2 * * * /bin/bash /home/CPANEL_USER/desa-app/deploy/cpanel/backup-desa.sh

APP_DIR="${APP_DIR:-$HOME/desa-app}"
PUBLIC_DIR="${PUBLIC_DIR:-$HOME/public_html}"
BACKUP_DIR="${BACKUP_DIR:-$HOME/backups/desa}"
KEEP_DAYS="${KEEP_DAYS:-14}"
STAMP="$(date +%Y%m%d-%H%M%S)"

mkdir -p "$BACKUP_DIR"

if [[ -f "$APP_DIR/.env" ]]; then
    read_env() {
        grep -E "^${1}=" "$APP_DIR/.env" | tail -n1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//"
    }
    DB_HOST="$(read_env DB_HOST)"
    DB_PORT="$(read_env DB_PORT)"
    DB_DATABASE="$(read_env DB_DATABASE)"
    DB_USERNAME="$(read_env DB_USERNAME)"
    DB_PASSWORD="$(read_env DB_PASSWORD)"

    MYSQL_PWD="$DB_PASSWORD" mysqldump \
        --single-transaction \
        --routines \
        --host="${DB_HOST:-127.0.0.1}" \
        --port="${DB_PORT:-3306}" \
        --user="$DB_USERNAME" \
        "$DB_DATABASE" | gzip > "$BACKUP_DIR/db-${STAMP}.sql.gz"
fi

if [[ -d "$PUBLIC_DIR/uploads" ]]; then
    tar -czf "$BACKUP_DIR/uploads-${STAMP}.tar.gz" -C "$PUBLIC_DIR" uploads
fi

if [[ -d "$APP_DIR/storage/app/private" ]]; then
    tar -czf "$BACKUP_DIR/private-${STAMP}.tar.gz" -C "$APP_DIR/storage/app" private
fi

find "$BACKUP_DIR" -type f -mtime +"$KEEP_DAYS" -delete
echo "[$(date -Iseconds)] Backup selesai di $BACKUP_DIR ($STAMP)"
