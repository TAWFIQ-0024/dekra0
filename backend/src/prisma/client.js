const { PrismaClient } = require('@prisma/client');

if (!process.env.DATABASE_URL) {
  console.error('❌ FATAL: DATABASE_URL is not defined in your .env file!');
  console.error('   → Create backend/.env with: DATABASE_URL="mysql://dekra_user:DekraUserSecure2026@localhost:3306/controle_technique"');
  process.exit(1);
}

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

// Test DB connection on startup and retry up to 5 times
async function connectWithRetry(retries = 5, delay = 3000) {
  for (let i = 1; i <= retries; i++) {
    try {
      await prisma.$connect();
      console.log('✅ Database connected successfully');
      return;
    } catch (err) {
      console.error(`⚠️  DB connection attempt ${i}/${retries} failed: ${err.message}`);
      if (i === retries) {
        console.error('❌ Could not connect to database after multiple attempts.');
        console.error('   → Make sure MariaDB/MySQL is running on the correct port.');
        console.error('   → Run: C:\\xampp\\mysql\\bin\\mysqld.exe --standalone');
        process.exit(1);
      }
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

connectWithRetry();

module.exports = prisma;
