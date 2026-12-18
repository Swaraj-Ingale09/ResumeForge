#!/bin/bash
# ResumeForge Backup Script
# Runs daily to backup PostgreSQL database and important files

set -e

# Configuration
BACKUP_DIR="/backups/resumeforge"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# Create backup directory
mkdir -p "$BACKUP_DIR/postgres"
mkdir -p "$BACKUP_DIR/media"
mkdir -p "$BACKUP_DIR/config"

echo "[$(date)] Starting backup..."

# PostgreSQL backup
echo "[$(date)] Backing up PostgreSQL database..."
docker exec resumeforge-db pg_dump -U postgres resumeforge | gzip > "$BACKUP_DIR/postgres/resumeforge_$DATE.sql.gz"

# Media backup (optional - can be large)
# echo "[$(date)] Backing up media files..."
# docker cp resumeforge-backend:/app/media "$BACKUP_DIR/media/media_$DATE"

# Config backup
echo "[$(date)] Backing up configuration..."
cp docker-compose.prod.yml "$BACKUP_DIR/config/docker-compose_$DATE.yml"
cp .env "$BACKUP_DIR/config/env_$DATE" 2>/dev/null || true

# Cleanup old backups
echo "[$(date)] Cleaning up backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR/postgres" -name "*.sql.gz" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR/media" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR/config" -mtime +$RETENTION_DAYS -delete

# Calculate backup size
BACKUP_SIZE=$(du -sh "$BACKUP_DIR" | cut -f1)

echo "[$(date)] Backup completed successfully!"
echo "[$(date)] Total backup size: $BACKUP_SIZE"

# Optional: Upload to S3
# if command -v aws &> /dev/null; then
#     echo "[$(date)] Uploading to S3..."
#     aws s3 sync "$BACKUP_DIR" s3://resumeforge-backups/ --delete
#     echo "[$(date)] S3 upload completed!"
# fi
