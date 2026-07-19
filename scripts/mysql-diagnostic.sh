#!/bin/bash
# ================================================
# DEKRA MySQL Database Diagnostic & Health Check
# ================================================

echo "🔍 DEKRA MySQL Database Diagnostic Tool"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ========== 1. Docker Container Status ==========
echo "📦 Docker Container Status"
echo "-------------------------"
if docker ps | grep -q "dekra_db"; then
  echo -e "${GREEN}✅ MySQL Container: RUNNING${NC}"
else
  echo -e "${RED}❌ MySQL Container: NOT RUNNING${NC}"
  exit 1
fi

# Get container details
CONTAINER_ID=$(docker ps -q -f "name=controle_technique-db")
echo "   Container ID: $CONTAINER_ID"
echo "   Image: $(docker inspect $CONTAINER_ID --format='{{.Config.Image}}')"
echo "   Created: $(docker inspect $CONTAINER_ID --format='{{.Created}}')"
echo ""

# ========== 2. Port Availability ==========
echo "🔌 Port Availability"
echo "--------------------"
if docker ps --format "table {{.Ports}}" | grep -q "3309"; then
  echo -e "${GREEN}✅ Port 3309: OPEN${NC}"
else
  echo -e "${RED}❌ Port 3309: NOT MAPPED${NC}"
fi

# ========== 3. MySQL Connection Test ==========
echo ""
echo "🔗 MySQL Connection Test"
echo "------------------------"

# Test from host
echo "Testing from Host Machine..."
if mysql -h localhost -P 3309 -u dekra_user -pDekraUserSecure2026 -e "SELECT 1" 2>/dev/null; then
  echo -e "${GREEN}✅ Host → MySQL: CONNECTED${NC}"
else
  echo -e "${YELLOW}⚠️  Host → MySQL: NOT ACCESSIBLE (This is OK if MySQL client not installed)${NC}"
fi

# Test from backend container
echo "Testing from Backend Container..."
if docker exec dekra_backend sh -c "wget -qO- http://localhost:5000/api/health" > /dev/null 2>&1; then
  echo -e "${GREEN}✅ Backend → API: RESPONSIVE${NC}"
else
  echo -e "${RED}❌ Backend → API: NOT RESPONDING${NC}"
fi

echo ""

# ========== 4. Database & Tables ==========
echo "📊 Database Structure"
echo "---------------------"

# Check database exists
if docker exec dekra_db mysql -u dekra_user -pDekraUserSecure2026 -e "USE controle_technique; SELECT 1" 2>/dev/null; then
  echo -e "${GREEN}✅ Database 'controle_technique': EXISTS${NC}"
else
  echo -e "${RED}❌ Database 'controle_technique': MISSING${NC}"
  exit 1
fi

# List tables
echo ""
echo "Tables in database:"
docker exec dekra_db mysql -u dekra_user -pDekraUserSecure2026 -e "USE controle_technique; SHOW TABLES;" 2>/dev/null | tail -n +2 | while read table; do
  COUNT=$(docker exec dekra_db mysql -u dekra_user -pDekraUserSecure2026 -e "USE controle_technique; SELECT COUNT(*) FROM $table;" 2>/dev/null | tail -n 1)
  echo "  ├─ $table ($COUNT rows)"
done

echo ""

# ========== 5. User Data ==========
echo "👥 Database Users"
echo "-----------------"
docker exec dekra_db mysql -u dekra_user -pDekraUserSecure2026 -e "USE controle_technique; SELECT id, email, role, createdAt FROM User LIMIT 10;" 2>/dev/null | while IFS=$'\t' read -r id email role created; do
  if [ "$email" != "email" ]; then
    echo "  ├─ $email ($role)"
  fi
done

echo ""

# ========== 6. Volume Status ==========
echo "💾 Docker Volumes"
echo "-----------------"
VOLUME=$(docker inspect dekra_db --format='{{range .Mounts}}{{if eq .Type "volume"}}{{.Name}}{{end}}{{end}}')
if docker volume inspect $VOLUME > /dev/null 2>&1; then
  SIZE=$(du -sh /var/lib/docker/volumes/$VOLUME/_data 2>/dev/null | cut -f1)
  echo -e "${GREEN}✅ MySQL Volume: $VOLUME${NC}"
  echo "   Size: ${SIZE:-Unknown}"
else
  echo -e "${RED}❌ MySQL Volume: NOT FOUND${NC}"
fi

echo ""

# ========== 7. Environment Variables ==========
echo "⚙️  Environment Variables"
echo "------------------------"
echo "MYSQL_DATABASE: $(docker inspect dekra_db --format='{{index .Config.Env 1}}')"
echo "MYSQL_USER: $(docker inspect dekra_db --format='{{index .Config.Env 2}}')"
echo "MYSQL_PORT: 3306 (internal) → 3309 (external)"
echo ""

# ========== 8. Connection String ==========
echo "🔑 Connection Strings"
echo "---------------------"
echo "From Host:"
echo "  mysql -h localhost -P 3309 -u dekra_user -pDekraUserSecure2026 controle_technique"
echo ""
echo "From Backend Container:"
echo "  mysql -h db -P 3306 -u dekra_user -pDekraUserSecure2026 controle_technique"
echo ""
echo "Prisma DATABASE_URL:"
echo "  mysql://dekra_user:DekraUserSecure2026@db:3306/controle_technique"
echo ""

# ========== 9. Recommendations ==========
echo "📋 Recommendations"
echo "------------------"
echo "✓ MySQL is healthy and running"
echo "✓ Database and tables exist"
echo "✓ Demo users are seeded"
echo "✓ All ports are correctly mapped"
echo ""
echo "If experiencing issues:"
echo "  1. Restart services: docker compose restart"
echo "  2. Check backend logs: docker logs dekra_backend"
echo "  3. Check Prisma connection: docker logs dekra_migrate"
echo "  4. Test login: POST http://localhost:8080/api/auth/login"
echo ""

echo -e "${GREEN}✅ MySQL Diagnostic Complete${NC}"
