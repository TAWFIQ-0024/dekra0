# ================================
# Dockerfile — Backend Node.js
# Gestion Réservation Contrôle Technique DEKRA
# ================================

# Stage 1: Dependencies
FROM node:20-alpine AS deps

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev --no-audit --no-fund && \
    npm cache clean --force

# Stage 2: Builder
FROM node:20-alpine AS builder

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma

RUN npm install --no-audit --no-fund && \
    npm cache clean --force

COPY . .

RUN npm run prisma:generate

# ================================
# Stage 3: Production
FROM node:20-alpine AS production

RUN apk add --no-cache openssl wget

# Créer utilisateur non-root pour sécurité
RUN addgroup -g 1001 nodeapp; adduser -D -u 1001 -G nodeapp nodeapp 2>/dev/null || true

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000
ENV NODE_OPTIONS="--max-old-space-size=512"

# Copier node_modules depuis deps
COPY --from=deps --chown=nodeapp:nodeapp /app/node_modules ./node_modules

# Copier Prisma Client depuis builder
COPY --from=builder --chown=nodeapp:nodeapp /app/node_modules/.prisma ./node_modules/.prisma

# Copier source depuis builder
COPY --from=builder --chown=nodeapp:nodeapp /app/src ./src
COPY --from=builder --chown=nodeapp:nodeapp /app/prisma ./prisma
COPY --chown=nodeapp:nodeapp package*.json ./
COPY --chown=nodeapp:nodeapp migrate.sh ./migrate.sh
RUN sed -i 's/\r$//' ./migrate.sh && chmod +x ./migrate.sh

EXPOSE 5000

USER nodeapp

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget -q --tries=1 --spider http://localhost:5000/api/health || exit 1

CMD ["node", "src/index.js"]
