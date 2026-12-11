import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';

@Injectable()
export class OnboardingService {
  constructor(private prisma: PrismaService) {}

  async getStatus(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { onboardingCompleted: true, tourCompleted: true, name: true, createdAt: true },
    });
    if (!tenant) throw new NotFoundException('Tenant introuvable');

    const exploitations = await this.prisma.exploitation.findMany({
      where: { tenantId },
      include: {
        _count: {
          select: { sites: true, lots: true, items: true, clients: true },
        },
      },
    });

    // === LOGIQUE INTELLIGENTE ===
    // Un compte est considere comme configure si :
    // 1. Le flag onboardingCompleted est deja true, OU
    // 2. Il a au moins une exploitation non-demo avec au moins 1 site
    //    (= le compte existait avant l'ajout de l'onboarding)
    const hasRealExploitation = exploitations.some(
      (e) => !e.isDemo && e._count.sites > 0,
    );
    const hasLots = exploitations.some(
      (e) => !e.isDemo && e._count.lots > 0,
    );
    const hasItems = exploitations.some(
      (e) => !e.isDemo && e._count.items > 0,
    );

    const isExistingAccount = hasRealExploitation || hasLots || hasItems;
    const completed = tenant.onboardingCompleted || isExistingAccount;

    // Auto-fix : si le compte existe deja mais le flag est false,
    // on met a jour pour eviter tout comportement bizarre ulterieur
    if (!tenant.onboardingCompleted && isExistingAccount) {
      await this.prisma.tenant.update({
        where: { id: tenantId },
        data: { onboardingCompleted: true },
      });
    }

    const hasDemo = exploitations.some((e) => e.isDemo);
    const totalSites = exploitations.reduce((s, e) => s + e._count.sites, 0);

    return {
      completed,
      tenantName: tenant.name,
      tourCompleted: tenant.tourCompleted || false,
      hasDemo,
      isExistingAccount,
      exploitations: exploitations.map((e) => ({
        id: e.id,
        name: e.name,
        isDemo: e.isDemo,
        sites: e._count.sites,
        lots: e._count.lots,
        items: e._count.items,
        clients: e._count.clients,
      })),
      totalSites,
    };
  }

  async complete(tenantId: string, dto: CompleteOnboardingDto) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant introuvable');

    const existingNonDemo = await this.prisma.exploitation.findFirst({
      where: { tenantId, isDemo: false },
      include: { sites: true },
    });

    let exploitationId: string;

    if (existingNonDemo) {
      exploitationId = existingNonDemo.id;
      await this.prisma.exploitation.update({
        where: { id: exploitationId },
        data: {
          name: dto.exploitationName,
          city: dto.city,
          country: dto.country || 'Burkina Faso',
          description: dto.description,
        },
      });
    } else {
      const created = await this.prisma.exploitation.create({
        data: {
          tenantId,
          name: dto.exploitationName,
          city: dto.city,
          country: dto.country || 'Burkina Faso',
          description: dto.description,
          isDemo: false,
        },
      });
      exploitationId = created.id;
    }

    const existingSites = await this.prisma.site.count({
      where: { exploitationId },
    });

    let siteId: string;
    if (existingSites === 0) {
      const site = await this.prisma.site.create({
        data: {
          exploitationId,
          name: dto.siteName,
          type: dto.siteType,
        },
      });
      siteId = site.id;
    } else {
      const site = await this.prisma.site.findFirst({ where: { exploitationId } });
      siteId = site!.id;
    }

    if (dto.lotName && dto.lotSpecies && dto.lotInitialCount && dto.lotInitialCount > 0) {
      const year = new Date().getFullYear();
      const count = await this.prisma.lot.count({
        where: {
          exploitationId,
          code: { startsWith: `LOT-${year}` },
        },
      });
      const code = `LOT-${year}-${String(count + 1).padStart(3, '0')}`;

      const lot = await this.prisma.lot.create({
        data: {
          exploitationId,
          siteId: dto.siteType === 'poultry' ? siteId : null,
          code,
          name: dto.lotName,
          species: dto.lotSpecies,
          productionType: dto.lotProductionType || 'ponte',
          arrivalDate: new Date(),
          initialCount: dto.lotInitialCount,
          currentCount: dto.lotInitialCount,
        },
      });

      await this.prisma.animalMovement.create({
        data: {
          lotId: lot.id,
          type: 'entry',
          quantity: dto.lotInitialCount,
          date: new Date(),
          reason: 'Entrée initiale',
        },
      });
    }

    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { onboardingCompleted: true },
    });

    return { message: 'Onboarding complete', exploitationId };
  }

  async completeTour(tenantId: string) {
    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: { tourCompleted: true },
    });
  }

  async resetTour(tenantId: string) {
    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: { tourCompleted: false },
    });
  }

  async createDemo(tenantId: string) {
    const existingDemo = await this.prisma.exploitation.findFirst({
      where: { tenantId, isDemo: true },
    });
    if (existingDemo) {
      throw new BadRequestException('Une exploitation de demonstration existe deja');
    }

    const now = new Date();
    const d = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
    const year = now.getFullYear();

    const exploitation = await this.prisma.exploitation.create({
      data: {
        tenantId,
        name: `Ferme Demo ${year}`,
        description:
          'Exploitation de demonstration. Decouvrez les fonctionnalites de Burkina Ferme avec des donnees d\'exemple. Vous pouvez supprimer ces donnees a tout moment.',
        city: 'Ouagadougou',
        country: 'Burkina Faso',
        isDemo: true,
      },
    });

    const [poultryA, poultryB, warehouse, plot] = await Promise.all([
      this.prisma.site.create({ data: { exploitationId: exploitation.id, name: 'Poulailler A (demo)', type: 'poultry', description: '500 pondeuses - Bande demo' } }),
      this.prisma.site.create({ data: { exploitationId: exploitation.id, name: 'Poulailler B (demo)', type: 'poultry', description: '300 poulets de chair - demo' } }),
      this.prisma.site.create({ data: { exploitationId: exploitation.id, name: 'Magasin principal (demo)', type: 'warehouse', description: 'Stock aliment et materiel' } }),
      this.prisma.site.create({ data: { exploitationId: exploitation.id, name: 'Parcelle de mais (demo)', type: 'plot', description: '2 hectares' } }),
    ]);

    const lotPondeuses = await this.prisma.lot.create({
      data: {
        exploitationId: exploitation.id, siteId: poultryA.id,
        code: `LOT-${year}-D01`, name: 'Bande A - Pondeuses (demo)',
        species: 'poule_pondeuse', productionType: 'ponte', breed: 'Isa Brown',
        arrivalDate: d(90), initialCount: 500, currentCount: 492,
        notes: 'Bande principale de ponte',
      },
    });

    await this.prisma.animalMovement.create({ data: { lotId: lotPondeuses.id, type: 'entry', quantity: 500, date: d(90), reason: 'Entrée initiale' } });
    await this.prisma.animalMovement.create({ data: { lotId: lotPondeuses.id, type: 'death', quantity: -8, date: d(15), reason: 'Mortalité cumulée' } });

    const lotChair = await this.prisma.lot.create({
      data: {
        exploitationId: exploitation.id, siteId: poultryB.id,
        code: `LOT-${year}-D02`, name: 'Bande B - Poulets chair (demo)',
        species: 'poulet_chair', productionType: 'chair', breed: 'Cobb 500',
        arrivalDate: d(30), initialCount: 300, currentCount: 296,
      },
    });

    await this.prisma.animalMovement.create({ data: { lotId: lotChair.id, type: 'entry', quantity: 300, date: d(30), reason: 'Entrée initiale' } });
    await this.prisma.animalMovement.create({ data: { lotId: lotChair.id, type: 'death', quantity: -4, date: d(10), reason: 'Mortalité' } });

    const eggRatios = [0.78, 0.80, 0.82, 0.79, 0.83, 0.85, 0.84];
    for (let i = 29; i >= 0; i--) {
      const date = d(i);
      date.setUTCHours(0, 0, 0, 0);
      const ratio = eggRatios[i % 7];
      const total = Math.round(492 * ratio);
      const broken = Math.floor(Math.random() * 4) + 1;
      const dirty = Math.floor(Math.random() * 3);
      const cracked = Math.floor(Math.random() * 2);
      const sold = i > 0 ? Math.round((total - broken - dirty - cracked) * 0.7) : 0;
      await this.prisma.eggCollection.create({
        data: { lotId: lotPondeuses.id, date, totalCollected: total, broken, dirty, cracked, sold },
      });
    }

    const [itemMais, itemPonte, itemVac, itemSac] = await Promise.all([
      this.prisma.item.create({ data: { exploitationId: exploitation.id, reference: 'DEMO-ALIM-MAIS', name: 'Mais concasse (demo)', category: 'aliment', unit: 'sac', minStock: 10, referencePrice: 8500, description: 'Sac de 50 kg' } }),
      this.prisma.item.create({ data: { exploitationId: exploitation.id, reference: 'DEMO-ALIM-PONTE', name: 'Aliment ponte (demo)', category: 'aliment', unit: 'sac', minStock: 8, referencePrice: 12000, description: 'Sac de 50 kg enrichi calcium' } }),
      this.prisma.item.create({ data: { exploitationId: exploitation.id, reference: 'DEMO-VAC-NEWC', name: 'Vaccin Newcastle (demo)', category: 'vaccin', unit: 'flacon', minStock: 5, referencePrice: 3500, description: 'Flacon 100 doses' } }),
      this.prisma.item.create({ data: { exploitationId: exploitation.id, reference: 'DEMO-SAC-OEUF', name: 'Alveoles oeufs (demo)', category: 'emballage', unit: 'unite', minStock: 20, referencePrice: 250, description: 'Alveole 30 oeufs' } }),
    ]);

    const stockMovements = [
      { item: itemMais, qty: 40, cost: 8500, daysAgo: 20, type: 'entry' as const },
      { item: itemPonte, qty: 25, cost: 12000, daysAgo: 18, type: 'entry' as const },
      { item: itemVac, qty: 12, cost: 3500, daysAgo: 15, type: 'entry' as const },
      { item: itemSac, qty: 100, cost: 250, daysAgo: 15, type: 'entry' as const },
      { item: itemMais, qty: 8, cost: null, daysAgo: 5, type: 'exit' as const },
      { item: itemPonte, qty: 5, cost: null, daysAgo: 4, type: 'exit' as const },
      { item: itemSac, qty: 30, cost: null, daysAgo: 3, type: 'exit' as const },
    ];

    for (const m of stockMovements) {
      await this.prisma.stockMovement.create({
        data: { itemId: m.item.id, siteId: warehouse.id, type: m.type, quantity: m.qty, unitCost: m.cost, date: d(m.daysAgo), reason: m.type === 'entry' ? 'Stock initial demo' : 'Distribution demo' },
      });
    }

    const [client1, client2, client3] = await Promise.all([
      this.prisma.client.create({ data: { exploitationId: exploitation.id, name: 'Restaurant Le Baobab (demo)', phone: '+22670111222', address: 'Ouagadougou' } }),
      this.prisma.client.create({ data: { exploitationId: exploitation.id, name: 'Mme Awa Sawadogo (demo)', phone: '+22670333444', address: 'Koudougou' } }),
      this.prisma.client.create({ data: { exploitationId: exploitation.id, name: 'Hotel Laico (demo)', phone: '+22670555666', address: 'Ouagadougou' } }),
    ]);

    const ventesData = [
      { client: client1, daysAgo: 15, status: 'paid', lines: [{ desc: '300 oeufs frais', qty: 300, pu: 150 }] },
      { client: client2, daysAgo: 10, status: 'partial', paid: 15000, lines: [{ desc: '200 oeufs frais', qty: 200, pu: 150 }] },
      { client: client3, daysAgo: 5, status: 'pending', lines: [{ desc: '5 poulets de chair', qty: 5, pu: 14000 }, { desc: '100 oeufs', qty: 100, pu: 150 }] },
      { client: client1, daysAgo: 2, status: 'paid', lines: [{ desc: '250 oeufs frais', qty: 250, pu: 150 }] },
    ];

    for (let i = 0; i < ventesData.length; i++) {
      const v = ventesData[i];
      const subtotal = v.lines.reduce((s, l) => s + l.qty * l.pu, 0);
      const paidAmount = v.status === 'paid' ? subtotal : v.paid || 0;

      const sale = await this.prisma.sale.create({
        data: {
          exploitationId: exploitation.id, clientId: v.client.id,
          number: `FAC-${year}-D${String(i + 1).padStart(3, '0')}`,
          date: d(v.daysAgo), dueDate: d(v.daysAgo - 30),
          subtotal, total: subtotal, paidAmount, status: v.status,
          lines: { create: v.lines.map((l) => ({ description: l.desc, quantity: l.qty, unitPrice: l.pu, lineTotal: l.qty * l.pu })) },
        },
      });

      if (paidAmount > 0) {
        await this.prisma.salePayment.create({ data: { saleId: sale.id, amount: paidAmount, method: 'cash', date: d(v.daysAgo), reference: 'Especes' } });
      }
    }

    const depensesData = [
      { cat: 'aliment', amt: 175000, desc: 'Achat 20 sacs mais', daysAgo: 12 },
      { cat: 'aliment', amt: 144000, desc: 'Achat 12 sacs aliment ponte', daysAgo: 8 },
      { cat: 'salaire', amt: 250000, desc: 'Salaire employe', daysAgo: 7 },
      { cat: 'sante', amt: 42000, desc: 'Vaccin Newcastle', daysAgo: 14 },
      { cat: 'eau_electricite', amt: 65000, desc: 'Facture eau et electricite', daysAgo: 5 },
      { cat: 'transport', amt: 18000, desc: 'Carburant livraison', daysAgo: 3 },
    ];

    for (const dep of depensesData) {
      await this.prisma.expense.create({
        data: { exploitationId: exploitation.id, date: d(dep.daysAgo), category: dep.cat, amount: dep.amt, description: dep.desc },
      });
    }

    await this.prisma.healthEvent.create({
      data: { exploitationId: exploitation.id, lotId: lotPondeuses.id, type: 'vaccination', date: d(14), productName: 'Vaccin Newcastle', dose: '1 dose/sujet', route: 'ocular', responsibleName: 'Dr. Ouedraogo (demo)', nextDueDate: new Date(now.getTime() + 16 * 24 * 60 * 60 * 1000), observations: 'Vaccination realisee sur 490 sujets' },
    });

    await this.prisma.healthEvent.create({
      data: { exploitationId: exploitation.id, lotId: lotChair.id, type: 'treatment', date: d(2), productName: 'Amoxicilline 20%', dose: '1g/L eau', route: 'oral', withdrawalDays: 7, observations: 'Traitement respiratoire' },
    });

    const [emp1, emp2] = await Promise.all([
      this.prisma.employee.create({ data: { exploitationId: exploitation.id, firstName: 'Boukary', lastName: 'Sawadogo (demo)', phone: '+22670111223', position: 'responsable', siteId: poultryA.id, status: 'active', hireDate: d(180) } }),
      this.prisma.employee.create({ data: { exploitationId: exploitation.id, firstName: 'Aminata', lastName: 'Traore (demo)', phone: '+22670222334', position: 'magasinier', siteId: warehouse.id, status: 'active', hireDate: d(90) } }),
    ]);

    const tachesData = [
      { title: 'Collecte oeufs du matin', desc: 'Collecter et enregistrer', priority: 'high', status: 'todo', daysFromNow: 0, recurrence: 'daily', assignee: emp1.id },
      { title: 'Distribution aliment', desc: '2 sacs aliment ponte', priority: 'high', status: 'todo', daysFromNow: 0, recurrence: 'daily', assignee: emp1.id },
      { title: 'Inventaire magasin', desc: 'Compter tous les articles', priority: 'high', status: 'todo', daysFromNow: 5, recurrence: 'monthly', assignee: emp2.id },
    ];

    for (const t of tachesData) {
      await this.prisma.task.create({
        data: { exploitationId: exploitation.id, title: t.title, description: t.desc, priority: t.priority, status: t.status, dueDate: new Date(now.getTime() + t.daysFromNow * 24 * 60 * 60 * 1000), recurrence: t.recurrence, assigneeId: t.assignee },
      });
    }

    const equipment = await this.prisma.equipment.create({
      data: { exploitationId: exploitation.id, code: 'DEMO-COUV-A', name: 'Couveuse A (demo)', category: 'couveuse', acquisitionDate: d(120), acquisitionCost: 350000, location: 'Batiment principal', status: 'active' },
    });

    await this.prisma.maintenance.create({
      data: { equipmentId: equipment.id, type: 'preventive', date: d(60), description: 'Nettoyage et verification', cost: 5000, performedBy: 'Technicien demo', nextDueDate: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000) },
    });

    return { message: 'Exploitation de demonstration creee avec succes', exploitationId: exploitation.id };
  }

  async deleteDemo(tenantId: string) {
    const demo = await this.prisma.exploitation.findFirst({
      where: { tenantId, isDemo: true },
    });
    if (!demo) throw new NotFoundException('Aucune exploitation de demonstration a supprimer');

    await this.prisma.exploitation.delete({ where: { id: demo.id } });
    return { message: 'Exploitation de demonstration supprimee' };
  }
}