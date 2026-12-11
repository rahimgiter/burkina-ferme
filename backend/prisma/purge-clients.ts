import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = 'admin@burkinaferme.bf'; // On garde le super admin
  const user = await prisma.user.findFirst({ where: { email } });
  
  if (!user) {
    console.log('Super admin introuvable');
    return;
  }

  console.log('Purge des données métier pour tous les autres comptes...');

  // Supprimer tous les tenants sauf celui de la plateforme
  await prisma.tenant.deleteMany({
    where: { slug: { not: 'burkina-ferme-platform' } }
  });

  console.log('✅ Tous les comptes clients et leurs données ont été supprimés.');
  console.log('Tu peux maintenant créer un nouveau compte via Super Admin, il sera 100% vide.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });