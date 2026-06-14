const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean ALL old data (reservations, vehicules, clients) — fresh start
  await prisma.controle.deleteMany({});
  await prisma.reservation.deleteMany({});
  await prisma.vehicule.deleteMany({});
  // Delete only CLIENT users (keep admin + tech)
  await prisma.user.deleteMany({ where: { role: 'CLIENT' } });

  // Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dekra.ma' },
    update: { password: adminPassword },
    create: {
      nom: 'Administrateur',
      prenom: 'DEKRA',
      email: 'admin@dekra.ma',
      password: adminPassword,
      telephone: '0522000001',
      role: 'ADMIN',
    },
  });

  // Technicien
  const techPassword = await bcrypt.hash('Tech@1234', 10);
  await prisma.user.upsert({
    where: { email: 'tech@dekra.ma' },
    update: { password: techPassword },
    create: {
      nom: 'Benali',
      prenom: 'Youssef',
      email: 'tech@dekra.ma',
      password: techPassword,
      telephone: '0522000002',
      role: 'TECHNICIEN',
    },
  });

  console.log('✅ Seed terminé — base propre!');
  console.log('👑 Admin:', admin.email, '/ admin123');
  console.log('🔧 Tech: tech@dekra.ma / Tech@1234');
  console.log('💡 Les clients vont s\'inscrire eux-mêmes via /register');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
