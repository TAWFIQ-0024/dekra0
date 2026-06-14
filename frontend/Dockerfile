# ================================
# Dockerfile — Frontend React + Vite
# Gestion Réservation Contrôle Technique DEKRA
# ================================

# Stage 1: Builder
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci && \
    npm cache clean --force

COPY . .

# Accept build arg so VITE_API_URL is baked into the bundle
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ================================
# Stage 2: Production - Nginx
FROM nginx:alpine AS production

RUN addgroup -g 1000 nginx-user && adduser -D -u 1000 -G nginx-user nginx-user 2>/dev/null || true

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

RUN chown -R nginx-user:nginx-user /usr/share/nginx/html && \
    chown -R nginx-user:nginx-user /var/cache/nginx && \
    chown -R nginx-user:nginx-user /var/log/nginx && \
    touch /var/run/nginx.pid && chown nginx-user:nginx-user /var/run/nginx.pid

EXPOSE 5173

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5173 || exit 1

CMD ["nginx", "-g", "daemon off;"]
