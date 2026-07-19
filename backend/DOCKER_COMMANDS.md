# DEKRA Project - Docker Commands

## Quick Start
```bash
# Start all services
docker compose up -d

# Stop all services
docker compose down

# Rebuild and start
docker compose up -d --build

# View all running containers
docker ps
```

## View Logs
```bash
# View all logs
docker compose logs -f

# View specific service logs
docker compose logs -f dekra_backend
docker compose logs -f dekra_frontend
docker compose logs -f dekra_db
docker compose logs -f dekra_phpmyadmin

# View last 50 lines
docker compose logs --tail=50
```

## Service Management
```bash
# Start specific service
docker compose up -d dekra_backend

# Stop specific service
docker compose stop dekra_backend

# Restart service
docker compose restart dekra_backend

# Remove stopped containers
docker compose rm

# Stop and remove everything (keeps volumes)
docker compose down

# Stop and remove everything (delete volumes)
docker compose down -v
```

## Container Operations
```bash
# Execute command in container
docker exec -it dekra_backend sh
docker exec -it dekra_db bash

# View container details
docker inspect dekra_backend

# Check container resource usage
docker stats

# Copy file from container
docker cp dekra_backend:/app/src ./backup/
```

## Database Commands
```bash
# Connect to MySQL
docker exec -it dekra_db mysql -u dekra_user -p

# Backup database
docker exec dekra_db mysqldump -u dekra_user -p controle_technique > backup.sql

# Restore database
docker exec -i dekra_db mysql -u dekra_user -p controle_technique < backup.sql

# View MySQL logs
docker logs dekra_db
```

## Backend Commands
```bash
# Run Prisma migrations
docker exec dekra_backend npx prisma migrate dev

# Generate Prisma client
docker exec dekra_backend npx prisma generate

# Seed database
docker exec dekra_backend npm run prisma:seed

# View backend logs
docker logs -f dekra_backend
```

## Frontend Commands
```bash
# Build frontend
docker exec dekra_frontend npm run build

# View frontend logs
docker logs -f dekra_frontend
```

## Network & Port Commands
```bash
# List networks
docker network ls

# Inspect network
docker network inspect dekra_network

# Check port bindings
docker port dekra_backend
docker port dekra_frontend
docker port dekra_db
```

## Image Management
```bash
# List all images
docker images

# Remove image
docker rmi controle-technique-backend

# Build specific image
docker build -t my-backend ./backend

# Tag image
docker tag controle-technique-backend myregistry/backend:v1
```

## Cleanup & Maintenance
```bash
# Remove unused images
docker image prune

# Remove unused volumes
docker volume prune

# Remove all unused containers, networks, images
docker system prune

# Check disk usage
docker system df

# Remove all (careful!)
docker system prune -a --volumes
```

## Health Check
```bash
# Check health status
docker ps --format "table {{.Names}}\t{{.Status}}"

# Test service connectivity
docker exec dekra_backend wget -q --tries=1 --spider http://localhost:5000/api/health

# Check network connectivity between containers
docker exec dekra_backend ping db
docker exec dekra_frontend ping backend
```

## Docker Compose File Management
```bash
# Validate docker-compose.yml
docker compose config

# Build all images without starting
docker compose build

# Pull latest images
docker compose pull

# Push images to registry
docker compose push
```

## Environment & Configuration
```bash
# View environment variables in container
docker exec dekra_backend env

# Update .env and restart
docker compose up -d --build

# Check compose file
cat docker-compose.yml
```

## Debugging
```bash
# Get container ID
docker ps -q -f "name=dekra_backend"

# Get container IP
docker inspect -f '{{range.NetworkSettings.Networks}}{{.IPAddress}}{{end}}' dekra_backend

# Check container events
docker events --filter 'container=dekra_backend'

# Inspect full container config
docker inspect dekra_backend

# View running processes in container
docker top dekra_backend
```

## Useful Aliases (add to .bashrc or .zshrc)
```bash
alias dc='docker compose'
alias dcu='docker compose up -d'
alias dcd='docker compose down'
alias dcl='docker compose logs -f'
alias dce='docker compose exec'
alias dcp='docker compose ps'
```

## Access Points
```
Frontend:        http://localhost:3000
Backend API:     http://localhost:5000
Database Admin:  http://localhost:8085
Database:        localhost:3309
```

## Default Credentials
```
Database (MySQL):
  User: dekra_user
  Pass: Dekra@2024Secure
  DB:   controle_technique

Admin Account:
  Email: admin@dekra.ma
  Pass:  Admin@1234

Technicien Account:
  Email: tech@dekra.ma
  Pass:  Tech@1234

Client Account:
  Email: client@test.ma
  Pass:  Client@1234

phpMyAdmin:
  User: root
  Pass: root_password_dekra
```

## Emergency Commands
```bash
# Force stop all containers
docker kill $(docker ps -q)

# Remove all containers
docker rm $(docker ps -aq)

# Reset everything
docker compose down -v
docker system prune -a --volumes

# Restart Docker daemon
docker restart
```
