#!/bin/bash
# DEPLOYMENT.md §7 — Otomatik yedekleme
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups/davetiyeai"
mkdir -p "$BACKUP_DIR"

# PostgreSQL yedek
docker compose exec -T postgres pg_dump \
  -U davetiyeai davetiyeai | gzip > "$BACKUP_DIR/db_$DATE.sql.gz"

# Eski yedekleri temizle (30 günden eski)
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +30 -delete

echo "Yedek tamamlandı: $BACKUP_DIR/db_$DATE.sql.gz"
