#!/usr/bin/env bash
# PostgreSQL Automated Backup Script (Linux/macOS/VPS)
# Usage: DATABASE_URL="postgresql://..." ./db/backup.sh

set -euo pipefail
mkdir -p backups
STAMP=$(date +"%Y%m%d-%H%M%S")
OUT="backups/bs-security-$STAMP.sql"

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Error: DATABASE_URL is not set."
  exit 1
fi

pg_dump "$DATABASE_URL" --no-owner --no-acl -f "$OUT"
gzip "$OUT"
echo "Backup created: ${OUT}.gz"
