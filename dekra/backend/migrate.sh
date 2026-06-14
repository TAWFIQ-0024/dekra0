#!/bin/sh
# ========================================================
# migrate.sh — Automated Prisma Migration & Seeding
# ========================================================

echo "⏳ Waiting for database to accept Prisma migrations..."

MAX_RETRIES=15
RETRY_COUNT=0
SUCCESS=1

until [ $RETRY_COUNT -eq $MAX_RETRIES ]; do
  RETRY_COUNT=$((RETRY_COUNT+1))
  echo "👉 [Attempt $RETRY_COUNT/$MAX_RETRIES] Running Prisma Database Push..."
  
  npx prisma@5 db push --skip-generate
  EXIT_CODE=$?
  
  if [ $EXIT_CODE -eq 0 ]; then
    echo "✅ Prisma Database Push completed successfully!"
    SUCCESS=0
    break
  fi
  
  echo "⚠️ Connection failed or database not ready. Retrying in 4 seconds..."
  sleep 4
done

if [ $SUCCESS -ne 0 ]; then
  echo "❌ Error: Prisma migration failed repeatedly after $MAX_RETRIES attempts!"
  exit 1
fi

echo "🌱 Seeding database..."
node src/prisma/seed.js
SEED_EXIT_CODE=$?

if [ $SEED_EXIT_CODE -ne 0 ]; then
  echo "❌ Error: Database seeding failed with exit code $SEED_EXIT_CODE!"
  exit $SEED_EXIT_CODE
fi

echo "🎉 Database migrated and seeded successfully!"
exit 0
