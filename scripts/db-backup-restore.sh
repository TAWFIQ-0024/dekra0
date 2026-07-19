#!/bin/bash
# ================================================
# DEKRA Database Backup & Restore Script
# ================================================

BACKUP_DIR="./database-backups"
DB_NAME="controle_technique"
DB_USER="dekra_user"
DB_PASSWORD="[PASSWORD]"
CONTAINER="controle_technique-db"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# ========== Backup ==========
backup_database() {
  echo -e "${YELLOW}📦 Creating Database Backup...${NC}"
  
  mkdir -p $BACKUP_DIR
  BACKUP_FILE="$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.sql"
  
  docker exec $CONTAINER mysqldump -u $DB_USER -p$DB_PASSWORD $DB_NAME > $BACKUP_FILE
  
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Backup created: $BACKUP_FILE${NC}"
    echo "   Size: $(du -h $BACKUP_FILE | cut -f1)"
  else
    echo -e "${RED}❌ Backup failed${NC}"
    exit 1
  fi
}

# ========== Restore ==========
restore_database() {
  if [ -z "$1" ]; then
    echo -e "${RED}❌ Usage: ./db-backup-restore.sh restore <backup-file>${NC}"
    exit 1
  fi
  
  BACKUP_FILE=$1
  
  if [ ! -f "$BACKUP_FILE" ]; then
    echo -e "${RED}❌ Backup file not found: $BACKUP_FILE${NC}"
    exit 1
  fi
  
  echo -e "${YELLOW}⚠️  Restoring database from: $BACKUP_FILE${NC}"
  echo -e "${YELLOW}This will OVERWRITE the current database!${NC}"
  read -p "Continue? (yes/no): " confirm
  
  if [ "$confirm" != "yes" ]; then
    echo "Cancelled."
    exit 0
  fi
  
  docker exec -i $CONTAINER mysql -u $DB_USER -p$DB_PASSWORD $DB_NAME < $BACKUP_FILE
  
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Database restored successfully${NC}"
  else
    echo -e "${RED}❌ Restore failed${NC}"
    exit 1
  fi
}

# ========== List Backups ==========
list_backups() {
  echo -e "${YELLOW}📋 Available Backups:${NC}"
  ls -lh $BACKUP_DIR/*.sql 2>/dev/null | awk '{print $9, "(" $5 ")"}' || echo "No backups found"
}

# ========== Main ==========
case "$1" in
  backup)
    backup_database
    ;;
  restore)
    restore_database "$2"
    ;;
  list)
    list_backups
    ;;
  *)
    echo "DEKRA Database Backup & Restore Tool"
    echo "===================================="
    echo ""
    echo "Usage:"
    echo "  ./db-backup-restore.sh backup              Create backup"
    echo "  ./db-backup-restore.sh restore <file>      Restore from backup"
    echo "  ./db-backup-restore.sh list                List all backups"
    echo ""
    echo "Examples:"
    echo "  ./db-backup-restore.sh backup"
    echo "  ./db-backup-restore.sh restore database-backups/controle_technique_20260518_001000.sql"
    ;;
esac
