import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function seedSuperAdmin() {
  const EMAIL = 'admin@burkinaferme.bf';
  const PASSWORD = 'Admin@2026!';
  const existing = await prisma.user.findFirst({ where: { email: EMAIL } });
  if (existing) {
    console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ Super-admin deja existant');
    return;
  }
  const platformTenant = await prisma.tenant.upsert({
    where: { slug: 'burkina-ferme-platform' },
    update: {},
    create: {
      name: 'Burkina Ferme - Plateforme',
      slug: 'burkina-ferme-platform',
      email: EMAIL,
      status: 'active',
    },
  });
  await prisma.user.create({
    data: {
      tenantId: platformTenant.id,
      email: EMAIL,
      passwordHash: await bcrypt.hash(PASSWORD, 12),
      firstName: 'Super',
      lastName: 'Admin',
      role: 'super_admin',
      isActive: true,
    },
  });
  console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ Super-admin cree');
}

async function seedDemoFarm() {
  const EMAIL = 'ferme.koudougou@example.bf';
  const PASSWORD = 'Ferme@2026!';
  let user = await prisma.user.findFirst({ where: { email: EMAIL } });

  if (!user) {
    const passwordHash = await bcrypt.hash(PASSWORD, 12);
    const tenant = await prisma.tenant.create({
      data: {
        name: 'Ferme Koudougou',
        slug: 'ferme-koudougou',
        email: EMAIL,
        status: 'active',
      },
    });
    await prisma.exploitation.create({
      data: {
        tenantId: tenant.id,
        name: 'Ferme Avicole de Koudougou',
        description:
          'Ferme avicole de 820 sujets specialisee en ponte, chair et petit elevage.',
        city: 'Koudougou',
        address: 'Secteur 12, Koudougou',
        country: 'Burkina Faso',
      },
    });
    user = await prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: EMAIL,
        passwordHash,
        firstName: 'Issa',
        lastName: 'Ouedraogo',
        phone: '+22670000000',
        role: 'owner',
        isActive: true,
      },
    });
    console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ Ferme de demo creee');
  } else {
    console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ Ferme de demo existante');
  }

  const exploitation = await prisma.exploitation.findFirst({
    where: { tenantId: user.tenantId },
  });
  if (!exploitation) return;

  // --- Sites ---
  let sites = await prisma.site.findMany({
    where: { exploitationId: exploitation.id },
  });
  if (sites.length === 0) {
    await prisma.site.createMany({
      data: [
        { exploitationId: exploitation.id, name: 'Poulailler A', type: 'poultry', description: '500 pondeuses - Bande A 2026' },
        { exploitationId: exploitation.id, name: 'Poulailler B', type: 'poultry', description: '300 poulets de chair' },
        { exploitationId: exploitation.id, name: 'Magasin principal', type: 'warehouse', description: 'Stock aliment, materiel et vaccins' },
        { exploitationId: exploitation.id, name: 'Parcelle de mais', type: 'plot', description: '2 hectares - Campagne 2026' },
      ],
    });
    sites = await prisma.site.findMany({
      where: { exploitationId: exploitation.id },
    });
    console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ 4 sites ajoutes');
  }

  // --- Lots ---
  let lots = await prisma.lot.findMany({
    where: { exploitationId: exploitation.id },
  });
  if (lots.length === 0) {
    const poultryA = sites.find((s) => s.name === 'Poulailler A');
    const poultryB = sites.find((s) => s.name === 'Poulailler B');
    const year = new Date().getFullYear();
    const now = new Date();
    const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    const lotsData = [
      {
        exploitationId: exploitation.id,
        siteId: poultryA?.id,
        code: `LOT-${year}-001`,
        name: 'Bande A - Pondeuses 2026',
        species: 'poule_pondeuse',
        productionType: 'ponte',
        breed: 'Isa Brown',
        arrivalDate: threeMonthsAgo,
        initialCount: 500,
        currentCount: 492,
        notes: 'Bande principale de ponte, demarree en septembre 2026',
      },
      {
        exploitationId: exploitation.id,
        siteId: poultryB?.id,
        code: `LOT-${year}-002`,
        name: 'Bande B - Poulets chair',
        species: 'poulet_chair',
        productionType: 'chair',
        breed: 'Cobb 500',
        arrivalDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
        initialCount: 300,
        currentCount: 296,
        notes: 'Bande de chair - sortie prevue fin janvier 2027',
      },
      {
        exploitationId: exploitation.id,
        siteId: null,
        code: `LOT-${year}-003`,
        name: 'Troupeau de moutons',
        species: 'mouton',
        productionType: 'reproduction',
        breed: 'Bali-Bali',
        arrivalDate: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000),
        initialCount: 20,
        currentCount: 19,
        notes: 'Troupeau reproducteur - 2 beliers, 17 brebis',
      },
    ];

    for (const lotData of lotsData) {
      const lot = await prisma.lot.create({ data: lotData });
      await prisma.animalMovement.create({
        data: {
          lotId: lot.id,
          type: 'entry',
          quantity: lotData.initialCount,
          date: lotData.arrivalDate,
          reason: 'EntrÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©e initiale',
        },
      });
      const diff = lotData.initialCount - lotData.currentCount;
      if (diff > 0) {
        await prisma.animalMovement.create({
          data: {
            lotId: lot.id,
            type: 'death',
            quantity: -diff,
            date: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
            reason: 'MortalitÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â© cumulÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©e',
          },
        });
      }
    }
    lots = await prisma.lot.findMany({
      where: { exploitationId: exploitation.id },
    });
    console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ 3 lots de demo ajoutes');
  }

  // --- Historique de ponte ---
  const poulePondeuseLot = lots.find((l) => l.species === 'poule_pondeuse');
  if (poulePondeuseLot) {
    const existingCollections = await prisma.eggCollection.count({
      where: { lotId: poulePondeuseLot.id },
    });
    if (existingCollections === 0) {
      const count = poulePondeuseLot.currentCount;
      const eggRatios = [0.78, 0.80, 0.82, 0.79, 0.83, 0.85, 0.84];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        d.setUTCHours(0, 0, 0, 0);
        const ratio = eggRatios[6 - i];
        const total = Math.round(count * ratio);
        const broken = Math.floor(Math.random() * 5) + 1;
        const dirty = Math.floor(Math.random() * 3);
        const cracked = Math.floor(Math.random() * 2);
        const forIncubation = i === 0 ? 40 : 0;
        const sold = i > 0 ? Math.round((total - broken - dirty - cracked) * 0.6) : 0;
        await prisma.eggCollection.create({
          data: {
            lotId: poulePondeuseLot.id,
            date: d,
            totalCollected: total,
            broken,
            dirty,
            cracked,
            forIncubation,
            sold,
            notes: i === 0 ? 'Collecte du jour' : undefined,
          },
        });
      }
      console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ 7 jours d historique de ponte ajoutes');
    }
  }

  // --- Articles de stock ---
  const existingItems = await prisma.item.count({
    where: { exploitationId: exploitation.id },
  });
  if (existingItems > 0) {
    console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¾ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¯ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â  Articles de stock deja existants (' + existingItems + ')');
    return;
  }

  const warehouse = sites.find((s) => s.name === 'Magasin principal');
  const now = new Date();
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const itemsData = [
    {
      reference: 'ALIM-MAIS',
      name: 'Mais concasse',
      category: 'aliment',
      unit: 'sac',
      minStock: 10,
      referencePrice: 8500,
      description: 'Sac de 50 kg',
      initialQty: 40,
      unitCost: 8500,
      exits: [{ qty: 5, reason: 'Distribution bande A', daysAgo: 7 }],
    },
    {
      reference: 'ALIM-PONTE',
      name: 'Aliment ponte',
      category: 'aliment',
      unit: 'sac',
      minStock: 8,
      referencePrice: 12000,
      description: 'Sac de 50 kg - enrichi calcium',
      initialQty: 25,
      unitCost: 12000,
      exits: [{ qty: 4, reason: 'Distribution pondeuses', daysAgo: 7 }],
    },
    {
      reference: 'ALIM-CHAIR',
      name: 'Aliment chair',
      category: 'aliment',
      unit: 'sac',
      minStock: 5,
      referencePrice: 11500,
      description: 'Sac de 50 kg - croissance',
      initialQty: 8,
      unitCost: 11500,
      exits: [{ qty: 3, reason: 'Distribution poulets chair', daysAgo: 5 }],
    },
    {
      reference: 'VAC-NEWC',
      name: 'Vaccin Newcastle',
      category: 'vaccin',
      unit: 'flacon',
      minStock: 5,
      referencePrice: 3500,
      description: 'Flacon 100 doses',
      initialQty: 12,
      unitCost: 3500,
      exits: [{ qty: 2, reason: 'Vaccination bande A', daysAgo: 14 }],
    },
    {
      reference: 'DESINFECT',
      name: 'Desinfectant',
      category: 'phytosanitaire',
      unit: 'L',
      minStock: 3,
      referencePrice: 4500,
      description: 'Bidon 1 litre',
      initialQty: 6,
      unitCost: 4500,
      exits: [{ qty: 1, reason: 'Nettoyage poulailler B', daysAgo: 3 }],
    },
    {
      reference: 'SAC-OEUF',
      name: 'Sac a oeufs (alveoles)',
      category: 'emballage',
      unit: 'unite',
      minStock: 20,
      referencePrice: 250,
      description: 'Alveole 30 oeufs',
      initialQty: 100,
      unitCost: 250,
      exits: [{ qty: 30, reason: 'Ventes du marche', daysAgo: 7 }],
    },
  ];

  for (const data of itemsData) {
    const item = await prisma.item.create({
      data: {
        exploitationId: exploitation.id,
        reference: data.reference,
        name: data.name,
        category: data.category,
        unit: data.unit,
        minStock: data.minStock,
        referencePrice: data.referencePrice,
        description: data.description,
      },
    });

    // Entree initiale
    await prisma.stockMovement.create({
      data: {
        itemId: item.id,
        siteId: warehouse?.id,
        type: 'entry',
        quantity: data.initialQty,
        unitCost: data.unitCost,
        date: twoWeeksAgo,
        reason: 'Stock initial',
      },
    });

    // Sorties
    for (const exit of data.exits) {
      const d = new Date(now.getTime() - exit.daysAgo * 24 * 60 * 60 * 1000);
      await prisma.stockMovement.create({
        data: {
          itemId: item.id,
          siteId: warehouse?.id,
          type: 'exit',
          quantity: exit.qty,
          date: d,
          reason: exit.reason,
        },
      });
    }
  }
  console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ 6 articles de stock avec mouvements ajoutes');
}


async function seedVentes() {
  const EMAIL = 'ferme.koudougou@example.bf';
  const user = await prisma.user.findFirst({ where: { email: EMAIL } });
  if (!user) return;

  const exploitation = await prisma.exploitation.findFirst({
    where: { tenantId: user.tenantId },
  });
  if (!exploitation) return;

  const existing = await prisma.client.count({
    where: { exploitationId: exploitation.id },
  });
  if (existing > 0) {
    console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¾ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¯ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â  Clients deja existants (' + existing + ')');
    return;
  }

  // --- Clients ---
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        exploitationId: exploitation.id,
        name: 'Restaurant Le Baobab',
        phone: '+22670111222',
        address: 'Ouagadougou, Secteur 15',
        notes: 'Client professionnel - commandes hebdomadaires',
      },
    }),
    prisma.client.create({
      data: {
        exploitationId: exploitation.id,
        name: 'Mme Awa Sawadogo',
        phone: '+22670333444',
        address: 'Koudougou, Marche central',
        notes: 'Revendeuse - achete 300 oeufs/semaine',
      },
    }),
    prisma.client.create({
      data: {
        exploitationId: exploitation.id,
        name: 'Hotel Laico',
        phone: '+22670555666',
        address: 'Ouagadougou, Avenue Kwame Nkrumah',
        notes: 'Fournisseur volailles - contrat mensuel',
      },
    }),
    prisma.client.create({
      data: {
        exploitationId: exploitation.id,
        name: 'Boucherie Moderne',
        phone: '+22670777888',
        address: 'Koudougou, Secteur 4',
        notes: 'Achat de poulets de chair',
      },
    }),
  ]);
  console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ 4 clients crees');

  // --- Ventes ---
  const lotPoule = await prisma.lot.findFirst({
    where: { exploitationId: exploitation.id, species: 'poule_pondeuse' },
  });

  const year = new Date().getFullYear();
  const now = new Date();
  const day = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

  // Vente 1 : payee, il y a 5 jours
  const sale1 = await prisma.sale.create({
    data: {
      exploitationId: exploitation.id,
      clientId: clients[0].id,
      number: `FAC-${year}-0001`,
      date: day(5),
      subtotal: 45_000,
      total: 45_000,
      paidAmount: 45_000,
      status: 'paid',
      lines: {
        create: [
          { description: '300 oeufs frais', quantity: 300, unitPrice: 150, lineTotal: 45_000 },
        ],
      },
      payments: {
        create: [
          {
            amount: 45_000,
            method: 'cash',
            date: day(5),
            reference: 'Especes',
          },
        ],
      },
    },
  });

  // Vente 2 : partielle, il y a 3 jours
  const sale2 = await prisma.sale.create({
    data: {
      exploitationId: exploitation.id,
      clientId: clients[1].id,
      number: `FAC-${year}-0002`,
      date: day(3),
      dueDate: day(-7),
      subtotal: 30_000,
      total: 30_000,
      paidAmount: 15_000,
      status: 'partial',
      lines: {
        create: [
          { description: '200 oeufs frais', quantity: 200, unitPrice: 150, lineTotal: 30_000 },
        ],
      },
      payments: {
        create: [
          {
            amount: 15_000,
            method: 'mobile_money',
            date: day(3),
            reference: 'MM-2026-1122',
          },
        ],
      },
    },
  });

  // Vente 3 : impayee, il y a 2 jours
  const sale3 = await prisma.sale.create({
    data: {
      exploitationId: exploitation.id,
      clientId: clients[2].id,
      number: `FAC-${year}-0003`,
      date: day(2),
      dueDate: day(-14),
      subtotal: 130_000,
      total: 130_000,
      paidAmount: 0,
      status: 'pending',
      notes: 'Paiement prevu fin de mois',
      lines: {
        create: [
          { description: '5 poulets de chair (2.5 kg)', quantity: 5, unitPrice: 14_000, lineTotal: 70_000 },
          { description: '200 oeufs frais', quantity: 200, unitPrice: 150, lineTotal: 30_000 },
          { description: '10 sacs de fientes', quantity: 10, unitPrice: 3_000, lineTotal: 30_000 },
        ],
      },
    },
  });

  // Vente 4 : payee aujourd'hui
  const sale4 = await prisma.sale.create({
    data: {
      exploitationId: exploitation.id,
      clientId: clients[3].id,
      number: `FAC-${year}-0004`,
      date: day(0),
      subtotal: 84_000,
      total: 84_000,
      paidAmount: 84_000,
      status: 'paid',
      lines: {
        create: [
          { description: '6 poulets de chair', quantity: 6, unitPrice: 14_000, lineTotal: 84_000 },
        ],
      },
      payments: {
        create: [
          {
            amount: 84_000,
            method: 'cash',
            date: day(0),
            reference: 'Especes',
          },
        ],
      },
    },
  });

  // Vente 5 : impayee, aujourd'hui
  const sale5 = await prisma.sale.create({
    data: {
      exploitationId: exploitation.id,
      clientId: clients[0].id,
      number: `FAC-${year}-0005`,
      date: day(0),
      subtotal: 22_500,
      total: 22_500,
      paidAmount: 0,
      status: 'pending',
      lines: {
        create: [
          { description: '150 oeufs frais', quantity: 150, unitPrice: 150, lineTotal: 22_500 },
        ],
      },
    },
  });

  console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ 5 ventes creees (dont 2 payees, 1 partielle, 2 impayees)');
}


async function seedFinances() {
  const EMAIL = 'ferme.koudougou@example.bf';
  const user = await prisma.user.findFirst({ where: { email: EMAIL } });
  if (!user) return;

  const exploitation = await prisma.exploitation.findFirst({
    where: { tenantId: user.tenantId },
  });
  if (!exploitation) return;

  const existing = await prisma.expense.count({
    where: { exploitationId: exploitation.id },
  });
  if (existing > 0) {
    console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¾ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¯ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â  Depenses deja existantes (' + existing + ')');
    return;
  }

  const now = new Date();
  const d = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

  const expenses = [
    { category: 'aliment', amount: 175_000, description: 'Achat 20 sacs mais concasse', date: d(12), reference: 'FA-001' },
    { category: 'aliment', amount: 144_000, description: 'Achat 12 sacs aliment ponte', date: d(8), reference: 'FA-002' },
    { category: 'salaire', amount: 250_000, description: 'Salaire employe mensuel', date: d(7), reference: 'SAL-11' },
    { category: 'sante', amount: 42_000, description: 'Vaccin Newcastle (12 flacons)', date: d(14), reference: 'VET-01' },
    { category: 'eau_electricite', amount: 65_000, description: 'Facture eau et electricite', date: d(5), reference: 'SONABEL-11' },
    { category: 'transport', amount: 18_000, description: 'Carburant livraison marche', date: d(3), reference: 'TR-03' },
  ];

  for (const e of expenses) {
    await prisma.expense.create({
      data: {
        exploitationId: exploitation.id,
        date: e.date,
        category: e.category,
        amount: e.amount,
        description: e.description,
        reference: e.reference,
        createdById: user.id,
      },
    });
  }
  console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ ' + expenses.length + ' depenses ajoutees');

  const revenues = [
    { category: 'vente_directe', amount: 35_000, description: 'Vente directe oeufs marche', date: d(6), reference: 'VD-01' },
    { category: 'prestation', amount: 25_000, description: 'Formation elevage (cooperative)', date: d(4), reference: 'PRE-01' },
    { category: 'vente_directe', amount: 12_000, description: 'Vente fientes', date: d(2), reference: 'VD-02' },
  ];

  for (const r of revenues) {
    await prisma.revenue.create({
      data: {
        exploitationId: exploitation.id,
        date: r.date,
        category: r.category,
        amount: r.amount,
        description: r.description,
        reference: r.reference,
        createdById: user.id,
      },
    });
  }
  console.log('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ ' + revenues.length + ' recettes manuelles ajoutees');
}


async function seedSante() {
  const EMAIL = 'ferme.koudougou@example.bf';
  const user = await prisma.user.findFirst({ where: { email: EMAIL } });
  if (!user) return;

  const exploitation = await prisma.exploitation.findFirst({
    where: { tenantId: user.tenantId },
  });
  if (!exploitation) return;

  const existing = await prisma.healthEvent.count({
    where: { exploitationId: exploitation.id },
  });
  if (existing > 0) {
    console.log('ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¾ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¯ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â  Evenements sante deja existants (' + existing + ')');
    return;
  }

  const lots = await prisma.lot.findMany({
    where: { exploitationId: exploitation.id },
  });
  const poules = lots.find((l) => l.species === 'poule_pondeuse');
  const poulets = lots.find((l) => l.species === 'poulet_chair');
  const moutons = lots.find((l) => l.species === 'mouton');

  if (!poules || !poulets) return;

  const now = new Date();
  const d = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
  const future = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

  // Vaccination Newcastle sur les pondeuses (il y a 14 jours, rappel dans 16j)
  await prisma.healthEvent.create({
    data: {
      exploitationId: exploitation.id,
      lotId: poules.id,
      type: 'vaccination',
      date: d(14),
      productName: 'Vaccin Newcastle (La Sota)',
      productBatch: 'LOT-NC-2026-11',
      dose: '1 dose/sujet',
      route: 'ocular',
      responsibleName: 'Dr. Ouedraogo',
      nextDueDate: future(16),
      observations: 'Vaccination realisee sur 490 sujets. Aucune reaction notable.',
      createdById: user.id,
    },
  });

  // Vaccination Gumboro sur les poulets de chair (il y a 20 jours)
  await prisma.healthEvent.create({
    data: {
      exploitationId: exploitation.id,
      lotId: poulets.id,
      type: 'vaccination',
      date: d(20),
      productName: 'Vaccin Gumboro',
      productBatch: 'LOT-GB-2026-10',
      dose: '1 dose/sujet',
      route: 'oral',
      responsibleName: 'Dr. Ouedraogo',
      observations: 'Administration dans l\'eau de boisson.',
      createdById: user.id,
    },
  });

  // Traitement actif sur les poulets de chair (il y a 2 jours, delai d'attente 7j)
  await prisma.healthEvent.create({
    data: {
      exploitationId: exploitation.id,
      lotId: poulets.id,
      type: 'treatment',
      date: d(2),
      productName: 'Amoxicilline 20%',
      productBatch: 'AMX-2026-11',
      dose: '1g/L d\'eau pendant 5 jours',
      route: 'oral',
      responsibleName: 'Dr. Ouedraogo',
      withdrawalDays: 7,
      observations: 'Traitement respiratoire suite a des rales observes.',
      notes: 'Ne pas vendre avant la fin du delai d\'attente (J+7).',
      createdById: user.id,
    },
  });

  // Visite veterinaire sur les pondeuses (il y a 7 jours)
  await prisma.healthEvent.create({
    data: {
      exploitationId: exploitation.id,
      lotId: poules.id,
      type: 'visit',
      date: d(7),
      responsibleName: 'Dr. Ouedraogo',
      observations: 'Controle de routine. Etat general satisfaisant. Recommandation : verifier le taux de calcium dans l\'aliment.',
      createdById: user.id,
    },
  });

  // Desinfection batiment (il y a 5 jours)
  await prisma.healthEvent.create({
    data: {
      exploitationId: exploitation.id,
      lotId: poules.id,
      type: 'disinfection',
      date: d(5),
      productName: 'Virkon S',
      dose: '1%',
      responsibleName: 'Issa Ouedraogo',
      observations: 'Desinfection complete du poulailler A apres nettoyage.',
      createdById: user.id,
    },
  });

  console.log('ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã¢â‚¬Â¦ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ 5 evenements sante ajoutes (2 vaccinations, 1 traitement, 1 visite, 1 desinfection)');
}


async function seedIncubation() {
  const EMAIL = 'ferme.koudougou@example.bf';
  const user = await prisma.user.findFirst({ where: { email: EMAIL } });
  if (!user) return;

  const exploitation = await prisma.exploitation.findFirst({
    where: { tenantId: user.tenantId },
  });
  if (!exploitation) return;

  const existingInc = await prisma.incubator.count({
    where: { exploitationId: exploitation.id },
  });
  if (existingInc > 0) {
    console.log('ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¹ÃƒÆ’Ã‚Â¯Ãƒâ€šÃ‚Â¸Ãƒâ€šÃ‚Â  Couveuses deja existantes (' + existingInc + ')');
    return;
  }

  const inc1 = await prisma.incubator.create({
    data: {
      exploitationId: exploitation.id,
      code: 'COUV-A',
      name: 'Couveuse A - 180 oeufs',
      capacity: 180,
      location: 'Batiment principal',
      status: 'active',
      notes: 'Couveuse automatique avec retournement motorise',
    },
  });

  const inc2 = await prisma.incubator.create({
    data: {
      exploitationId: exploitation.id,
      code: 'COUV-B',
      name: 'Couveuse B - 90 oeufs',
      capacity: 90,
      location: 'Batiment annexe',
      status: 'active',
      notes: 'Couveuse manuelle pour petits lots',
    },
  });
  console.log('ÃƒÆ’Ã‚Â¢Ãƒâ€¦Ã¢â‚¬Å“ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ 2 couveuses creees');

  const now = new Date();
  const d = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

  // Cycle 1 : en cours (J+15, eclosion prevue dans 6j)
  const startDate1 = d(15);
  const expected1 = new Date(startDate1);
  expected1.setDate(expected1.getDate() + 21);

  await prisma.incubationCycle.create({
    data: {
      exploitationId: exploitation.id,
      incubatorId: inc1.id,
      code: `INC-${startDate1.getFullYear()}-001`,
      species: 'poule_pondeuse',
      eggOrigin: 'Bande A - Pondeuses 2026',
      eggCount: 160,
      incubationDays: 21,
      startedAt: startDate1,
      expectedHatchDate: expected1,
      status: 'incubating',
      mirageDate: d(8),
      fertileEggs: 142,
      discardedEggs: 18,
      mirageNotes: '18 oeufs clairs ecartes au mirage du 7e jour.',
      createdById: user.id,
    },
  });

  // Cycle 2 : termine il y a 10j
  const startDate2 = d(31);
  const hatchDate2 = new Date(startDate2);
  hatchDate2.setDate(hatchDate2.getDate() + 21);

  const completedCycle = await prisma.incubationCycle.create({
    data: {
      exploitationId: exploitation.id,
      incubatorId: inc2.id,
      code: `INC-${startDate2.getFullYear()}-002`,
      species: 'pintade',
      eggOrigin: 'Achat marche - Koudougou',
      eggCount: 80,
      incubationDays: 26,
      startedAt: startDate2,
      expectedHatchDate: (() => {
        const d2 = new Date(startDate2);
        d2.setDate(d2.getDate() + 26);
        return d2;
      })(),
      status: 'completed',
      mirageDate: (() => {
        const d2 = new Date(startDate2);
        d2.setDate(d2.getDate() + 7);
        return d2;
      })(),
      fertileEggs: 68,
      discardedEggs: 12,
      hatchedAt: hatchDate2,
      hatchedCount: 58,
      weakCount: 6,
      deadInShell: 4,
      hatchNotes: 'Bon taux d eclosion. 6 poussins faibles isoles.',
      createdById: user.id,
    },
  });
  console.log('ÃƒÆ’Ã‚Â¢Ãƒâ€¦Ã¢â‚¬Å“ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ 2 cycles d incubation crees (1 en cours, 1 termine)');
}


async function seedPersonnel() {
  const EMAIL = 'ferme.koudougou@example.bf';
  const user = await prisma.user.findFirst({ where: { email: EMAIL } });
  if (!user) return;

  const exploitation = await prisma.exploitation.findFirst({
    where: { tenantId: user.tenantId },
  });
  if (!exploitation) return;

  const existing = await prisma.employee.count({
    where: { exploitationId: exploitation.id },
  });
  if (existing > 0) {
    console.log('INFO Employes deja existants (' + existing + ')');
    return;
  }

  const sites = await prisma.site.findMany({
    where: { exploitationId: exploitation.id },
  });
  const poultryA = sites.find((s) => s.name === 'Poulailler A');
  const warehouse = sites.find((s) => s.name === 'Magasin principal');

  const now = new Date();
  const d = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
  const future = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

  const emp1 = await prisma.employee.create({
    data: {
      exploitationId: exploitation.id,
      firstName: 'Boukary',
      lastName: 'Sawadogo',
      phone: '+22670111223',
      position: 'responsable',
      siteId: poultryA?.id,
      status: 'active',
      hireDate: d(180),
      notes: 'Responsable du poulailler A depuis 6 mois',
    },
  });

  const emp2 = await prisma.employee.create({
    data: {
      exploitationId: exploitation.id,
      firstName: 'Aminata',
      lastName: 'Traore',
      phone: '+22670222334',
      position: 'magasinier',
      siteId: warehouse?.id,
      status: 'active',
      hireDate: d(90),
      notes: 'Gere le magasin principal',
    },
  });

  const emp3 = await prisma.employee.create({
    data: {
      exploitationId: exploitation.id,
      firstName: 'Moussa',
      lastName: 'Ouedraogo',
      phone: '+22670333445',
      position: 'ouvrier',
      siteId: poultryA?.id,
      status: 'active',
      hireDate: d(60),
      notes: 'Employe polyvalent',
    },
  });
  console.log('OK 3 employes crees');

  // --- Taches ---
  const tasks = [
    {
      title: 'Collecte des oeufs du matin',
      description: 'Collecter les oeufs du poulailler A et enregistrer dans lapplication',
      priority: 'high',
      status: 'todo',
      dueDate: future(0),
      recurrence: 'daily',
      assigneeId: emp1.id,
      siteId: poultryA?.id,
    },
    {
      title: 'Distribution aliment pondeuses',
      description: 'Distribuer 2 sacs daliment ponte aux 500 pondeuses',
      priority: 'high',
      status: 'todo',
      dueDate: future(0),
      recurrence: 'daily',
      assigneeId: emp3.id,
      siteId: poultryA?.id,
    },
    {
      title: 'Nettoyage poulailler B',
      description: 'Nettoyage complet et desinfection legere',
      priority: 'medium',
      status: 'in_progress',
      dueDate: future(1),
      recurrence: 'weekly',
      assigneeId: emp3.id,
      siteId: poultryA?.id,
    },
    {
      title: 'Inventaire mensuel magasin',
      description: 'Compter tous les articles et mettre a jour les stocks',
      priority: 'high',
      status: 'todo',
      dueDate: future(5),
      recurrence: 'monthly',
      assigneeId: emp2.id,
      siteId: warehouse?.id,
    },
    {
      title: 'Verifier couveuse A',
      description: 'Controle temperature et humidite - noter dans le carnet',
      priority: 'urgent',
      status: 'todo',
      dueDate: future(0),
      recurrence: 'daily',
      assigneeId: emp1.id,
    },
    {
      title: 'Reparation abreuvoir',
      description: 'Un abreuvoir fuit dans le poulailler B',
      priority: 'medium',
      status: 'done',
      dueDate: d(2),
      completedAt: d(1),
      recurrence: 'none',
      assigneeId: emp3.id,
      siteId: poultryA?.id,
    },
  ];

  for (const t of tasks) {
    await prisma.task.create({
      data: {
        exploitationId: exploitation.id,
        ...t,
      },
    });
  }
  console.log('OK ' + tasks.length + ' taches creees');
}


async function seedEquipements() {
  const EMAIL = 'ferme.koudougou@example.bf';
  const user = await prisma.user.findFirst({ where: { email: EMAIL } });
  if (!user) return;

  const exploitation = await prisma.exploitation.findFirst({
    where: { tenantId: user.tenantId },
  });
  if (!exploitation) return;

  const existing = await prisma.equipment.count({
    where: { exploitationId: exploitation.id },
  });
  if (existing > 0) {
    console.log('INFO Equipements deja existants (' + existing + ')');
    return;
  }

  const sites = await prisma.site.findMany({
    where: { exploitationId: exploitation.id },
  });
  const poultryA = sites.find((s) => s.name === 'Poulailler A');
  const warehouse = sites.find((s) => s.name === 'Magasin principal');

  const now = new Date();
  const d = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
  const future = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

  // --- Equipements ---
  const eq1 = await prisma.equipment.create({
    data: {
      exploitationId: exploitation.id,
      siteId: warehouse?.id,
      code: 'EQ-TRACT-001',
      name: 'Tracteur Massey Ferguson',
      category: 'tracteur',
      brand: 'Massey Ferguson',
      model: 'MF 385',
      serialNumber: 'MF385-2024-0892',
      acquisitionDate: d(365),
      acquisitionCost: 8500000,
      location: 'Garage principal',
      status: 'active',
      notes: 'Tracteur principal pour les travaux de la parcelle',
    },
  });

  const eq2 = await prisma.equipment.create({
    data: {
      exploitationId: exploitation.id,
      siteId: poultryA?.id,
      code: 'EQ-COUV-001',
      name: 'Couveuse A - 180 oeufs',
      category: 'couveuse',
      brand: 'Lyon',
      model: 'L180',
      acquisitionDate: d(180),
      acquisitionCost: 350000,
      location: 'Batiment principal',
      status: 'active',
      notes: 'Couveuse automatique avec retournement motorise',
    },
  });

  const eq3 = await prisma.equipment.create({
    data: {
      exploitationId: exploitation.id,
      siteId: warehouse?.id,
      code: 'EQ-GEN-001',
      name: 'Groupe electrogene 5 KVA',
      category: 'generateur',
      brand: 'Perkins',
      acquisitionDate: d(200),
      acquisitionCost: 450000,
      location: 'Magasin',
      status: 'broken',
      notes: 'Ne demarre plus - a reparer en urgence',
    },
  });

  const eq4 = await prisma.equipment.create({
    data: {
      exploitationId: exploitation.id,
      siteId: null,
      code: 'EQ-PUMP-001',
      name: 'Pompe a eau immergee',
      category: 'pompe',
      brand: 'Pedrollo',
      acquisitionDate: d(150),
      acquisitionCost: 180000,
      location: 'Puits principal',
      status: 'active',
    },
  });
  console.log('OK 4 equipements crees');

  // --- Maintenances ---
  await prisma.maintenance.create({
    data: {
      equipmentId: eq1.id,
      type: 'preventive',
      date: d(30),
      description: 'Vidange moteur et changement filtre a huile',
      cost: 45000,
      performedBy: 'Garage Ouedraogo',
      partsUsed: 'Filtre a huile, huile moteur 15W40',
      nextDueDate: future(60),
      status: 'completed',
    },
  });

  await prisma.maintenance.create({
    data: {
      equipmentId: eq2.id,
      type: 'preventive',
      date: d(60),
      description: 'Nettoyage et verification du thermostat',
      cost: 5000,
      performedBy: 'Issa Ouedraogo',
      nextDueDate: d(5),
      status: 'completed',
    },
  });

  await prisma.maintenance.create({
    data: {
      equipmentId: eq3.id,
      type: 'corrective',
      date: d(3),
      description: 'Diagnostic panne de demarrage',
      performedBy: 'Technicien externe',
      nextDueDate: future(2),
      status: 'in_progress',
      notes: 'Demarreur a remplacer - piece commandee',
    },
  });

  await prisma.maintenance.create({
    data: {
      equipmentId: eq4.id,
      type: 'preventive',
      date: d(90),
      description: 'Verification annuelle de la pompe',
      cost: 15000,
      performedBy: 'Issa Ouedraogo',
      nextDueDate: future(15),
      status: 'completed',
    },
  });
  console.log('OK 4 maintenances creees (1 en retard, 1 corrective, 2 preventives)');
}


async function seedAchats() {
  const EMAIL = 'ferme.koudougou@example.bf';
  const user = await prisma.user.findFirst({ where: { email: EMAIL } });
  if (!user) return;

  const exploitation = await prisma.exploitation.findFirst({
    where: { tenantId: user.tenantId },
  });
  if (!exploitation) return;

  const existing = await prisma.supplier.count({
    where: { exploitationId: exploitation.id },
  });
  if (existing > 0) {
    console.log('INFO Fournisseurs deja existants (' + existing + ')');
    return;
  }

  const now = new Date();
  const d = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
  const future = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

  // --- Fournisseurs ---
  const sup1 = await prisma.supplier.create({
    data: {
      exploitationId: exploitation.id,
      name: 'Provendes du Faso',
      phone: '+22670123456',
      email: 'contact@provendes-faso.bf',
      address: 'Zone industrielle, Ouagadougou',
      category: 'Aliments',
      notes: 'Fournisseur principal daliments',
    },
  });

  const sup2 = await prisma.supplier.create({
    data: {
      exploitationId: exploitation.id,
      name: 'Vetopharm Burkina',
      phone: '+22670234567',
      email: 'ventes@vetopharm.bf',
      address: 'Koudougou, Secteur 5',
      category: 'Veterinaire',
      notes: 'Vaccins et medicaments',
    },
  });

  const sup3 = await prisma.supplier.create({
    data: {
      exploitationId: exploitation.id,
      name: 'Agri-Materiel BF',
      phone: '+22670345678',
      address: 'Ouagadougou',
      category: 'Materiel',
      notes: 'Materiel agricole et equipements',
    },
  });
  console.log('OK 3 fournisseurs crees');

  // Recuperer les items
  const items = await prisma.item.findMany({
    where: { exploitationId: exploitation.id },
  });
  const maisItem = items.find((i) => i.reference === 'ALIM-MAIS');
  const ponteItem = items.find((i) => i.reference === 'ALIM-PONTE');
  const newcastleItem = items.find((i) => i.reference === 'VAC-NEWC');

  const year = new Date().getFullYear();

  // --- Commande 1 : recue ---
  const po1 = await prisma.purchaseOrder.create({
    data: {
      exploitationId: exploitation.id,
      supplierId: sup1.id,
      number: `CMD-${year}-0001`,
      date: d(15),
      expectedDate: d(10),
      subtotal: 425000,
      total: 425000,
      status: 'received',
      receivedAt: d(12),
      notes: 'Commande daliments pour le mois',
      lines: {
        create: [
          { itemId: maisItem?.id, description: '50 sacs mais concasse', quantity: 50, unitPrice: 8500, lineTotal: 425000, receivedQty: 50 },
        ],
      },
    },
  });

  await prisma.purchaseReception.create({
    data: {
      purchaseOrderId: po1.id,
      date: d(12),
      notes: 'Reception complete conforme',
    },
  });

  // --- Commande 2 : partielle ---
  const po2 = await prisma.purchaseOrder.create({
    data: {
      exploitationId: exploitation.id,
      supplierId: sup1.id,
      number: `CMD-${year}-0002`,
      date: d(5),
      expectedDate: future(2),
      subtotal: 600000,
      total: 600000,
      status: 'partial',
      notes: 'Livraison en 2 fois',
      lines: {
        create: [
          { itemId: ponteItem?.id, description: '50 sacs aliment ponte', quantity: 50, unitPrice: 12000, lineTotal: 600000, receivedQty: 30 },
        ],
      },
    },
  });

  await prisma.purchaseReception.create({
    data: {
      purchaseOrderId: po2.id,
      date: d(3),
      notes: 'Premiere livraison : 30 sacs sur 50',
    },
  });

  // --- Commande 3 : envoyee (en attente) ---
  const po3 = await prisma.purchaseOrder.create({
    data: {
      exploitationId: exploitation.id,
      supplierId: sup2.id,
      number: `CMD-${year}-0003`,
      date: d(2),
      expectedDate: future(3),
      subtotal: 35000,
      total: 35000,
      status: 'sent',
      notes: 'Vaccins pour la prochaine campagne',
      lines: {
        create: [
          { itemId: newcastleItem?.id, description: '10 flacons vaccin Newcastle', quantity: 10, unitPrice: 3500, lineTotal: 35000, receivedQty: 0 },
        ],
      },
    },
  });

  console.log('OK 3 commandes creees (1 recue, 1 partielle, 1 en attente)');
}


async function seedAdminDemoRequests() {
  const existing = await prisma.demoRequest.count();
  if (existing > 0) {
    console.log('INFO Demo requests deja existantes (' + existing + ')');
    return;
  }

  const now = new Date();
  const d = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

  await prisma.demoRequest.createMany({
    data: [
      {
        fullName: 'Moussa Traore',
        email: 'moussa.traore@example.bf',
        phone: '+22670123456',
        farmName: 'Ferme Traore',
        farmType: 'Aviculture',
        message: 'Je veux tester la plateforme pour ma ferme de 500 pondeuses.',
        status: 'pending',
        createdAt: d(1),
      },
      {
        fullName: 'Awa Ouedraogo',
        email: 'awa.ouedraogo@example.bf',
        phone: '+22670234567',
        farmName: 'Cooperative Wend-Panga',
        farmType: 'Mixte (agriculture + elevage)',
        message: 'Nous sommes une cooperative de 15 membres. Avons-nous besoin d un compte special ?',
        status: 'pending',
        createdAt: d(3),
      },
      {
        fullName: 'Ibrahim Sawadogo',
        email: 'ibrahim.sawadogo@example.bf',
        phone: '+22670345678',
        farmName: 'Ferme Sawadogo',
        farmType: 'Poulets de chair',
        message: 'Besoin de gerer 3 sites differents.',
        status: 'contacted',
        notes: 'Contacte par telephone le ' + d(2).toLocaleDateString('fr-FR') + '. Interesse mais veut voir la demo d abord.',
        handledAt: d(2),
        createdAt: d(5),
      },
      {
        fullName: 'Fatou Kone',
        email: 'fatou.kone@example.bf',
        phone: '+22670456789',
        farmName: 'Ferme Kone',
        farmType: 'Maraichage',
        message: 'Je suis maraichere, je veux gerer mes parcelles et mes ventes.',
        status: 'pending',
        createdAt: d(7),
      },
    ],
  });
  console.log('OK 4 demandes de demo ajoutees');
}

async function main() {
  await seedSuperAdmin();
  await seedDemoFarm();
  await seedVentes();
  await seedFinances();
  await seedSante();
  await seedIncubation();
  await seedPersonnel();
  await seedEquipements();
  await seedAchats();
  await seedAdminDemoRequests();
}

main()
  .catch((e) => {
    console.error('ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚ÂÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¾ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ Erreur :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });