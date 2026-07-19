#!/bin/bash
# ================================================
# DEKRA Complete System Reset & Fix
# ================================================

echo "🔄 DEKRA System Reset & Fix"
echo "============================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# ========== 1. Stop Services ==========
echo -e "${YELLOW}1️⃣  Stopping services...${NC}"
docker compose down -v
echo -e "${GREEN}✅ Services stopped${NC}"
echo ""

# ========== 2. Clean Volumes ==========
echo -e "${YELLOW}2️⃣  Cleaning Docker volumes...${NC}"
docker volume rm controle-technique_mysql_data 2>/dev/null || true
echo -e "${GREEN}✅ Volumes cleaned${NC}"
echo ""

# ========== 3. Clean Build Cache ==========
echo -e "${YELLOW}3️⃣  Cleaning build cache...${NC}"
docker system prune -f
echo -e "${GREEN}✅ Cache cleaned${NC}"
echo ""

# ========== 4. Rebuild Images ==========
echo -e "${YELLOW}4️⃣  Rebuilding Docker images...${NC}"
docker compose build --no-cache
echo -e "${GREEN}✅ Images rebuilt${NC}"
echo ""

# ========== 5. Start Fresh ==========
echo -e "${YELLOW}5️⃣  Starting services...${NC}"
docker compose up -d
echo -e "${GREEN}✅ Services started${NC}"
echo ""

# ========== 6. Wait for services ==========
echo -e "${YELLOW}6️⃣  Waiting for services to be healthy...${NC}"
sleep 15
echo -e "${GREEN}✅ Services ready${NC}"
echo ""

# ========== 7. Verify ==========
echo -e "${YELLOW}7️⃣  Verifying services...${NC}"
echo ""

echo "Service Status:"
docker ps --format "table {{.Names}}\t{{.Status}}" | grep dekra

echo ""
echo "Database Tables:"
docker exec dekra_db mysql -u dekra_user -pDekraUserSecure2026 -e "USE controle_technique; SHOW TABLES;" 2>/dev/null | tail -n +2

echo ""
echo "Demo Users:"
docker exec dekra_db mysql -u dekra_user -pDekraUserSecure2026 -e "USE controle_technique; SELECT email, role FROM User LIMIT 3;" 2>/dev/null | tail -n +2

echo ""
echo "API Health:"
docker exec dekra_frontend sh -c "wget -qO- http://dekra_backend:5000/api/health" | sed 's/,/,\n/g'

echo ""
echo -e "${GREEN}✅ System Reset Complete!${NC}"
echo ""
echo "Access Points:"
echo "  Frontend:    http://localhost:3000"
echo "  Backend:     http://localhost:8080"
echo "  Database:    localhost:3309"
echo "  phpMyAdmin:  http://localhost:8085"
echo ""
echo "Demo Accounts:"
echo "  Admin:     admin@dekra.ma / Admin@1234"
echo "  Technicien: tech@dekra.ma / Tech@1234"
echo "  Client:    client@test.ma / Client@1234"