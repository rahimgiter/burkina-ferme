import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('=== Fix onboardingCompleted pour comptes existants ===\n');

  const tenants = await prisma.tenant.findMany({
    where: { onboardingCompleted: false },
    include: {
      exploitations: {
        include: {
          _count: { select: { sites: true, lots: true, items: true } },
        },
      },
    },
  });

  console.log(`${tenants.length} tenant(s) avec onboardingCompleted=false\n`);

  let fixed = 0;
  let skipped = 0;

  for (const tenant of tenants) {
    const isPlatform = tenant.slug === 'burkina-ferme-platform';
    if (isPlatform) {
      console.log(`  [SKIP] ${tenant.name} (compte plateforme)`);
      skipped++;
      continue;
    }

    const hasReal = tenant.exploitations.some(
      (e) => !e.isDemo && (e._count.sites > 0 || e._count.lots > 0 || e._count.items > 0),
    );

    if (hasReal) {
      await prisma.tenant.update({
        where: { id: tenant.id },
        data: { onboardingCompleted: true },
      });
      console.log(`  [FIX]  ${tenant.name} (${tenant.slug}) -> marque comme complete`);
      fixed++;
    } else {
      const hasExpl = tenant.exploitations.filter((e) => !e.isDemo).length;
      console.log(`  [NEW]  ${tenant.name} (${tenant.slug}) -> ${hasExpl} exploitation(s) sans donnees`);
      skipped++;
    }
  }

  console.log(`\n=== Resultat ===`);
  console.log(`  ${fixed} compte(s) corrige(s)`);
  console.log(`  ${skipped} compte(s) laisse(s) en onboarding`);
}

main()
  .catch((e) => {
    console.error('Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });