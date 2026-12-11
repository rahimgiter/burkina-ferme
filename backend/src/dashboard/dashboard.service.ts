import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(tenantId: string) {
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(now);
    todayEnd.setHours(23, 59, 59, 999);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // 1. Effectif total (somme des lots actifs)
    const lots = await this.prisma.lot.findMany({
      where: { exploitation: { tenantId }, isActive: true },
      select: { currentCount: true },
    });
    const totalAnimals = lots.reduce((s, l) => s + l.currentCount, 0);

    // 2. Oeufs aujourd'hui
    const todayEggs = await this.prisma.eggCollection.aggregate({
      where: {
        lot: { exploitation: { tenantId } },
        date: { gte: todayStart, lte: todayEnd },
      },
      _sum: { totalCollected: true },
    });
    const eggsToday = todayEggs._sum.totalCollected || 0;

    // 3. Stock aliment (articles de categorie 'aliment')
    const feedItems = await this.prisma.item.findMany({
      where: {
        exploitation: { tenantId },
        category: 'aliment',
        isActive: true,
      },
      include: { movements: { select: { type: true, quantity: true } } },
    });
    let feedStock = 0;
    for (const item of feedItems) {
      const stock = item.movements.reduce((sum, m) => {
        if (m.type === 'entry') return sum + m.quantity;
        if (m.type === 'exit') return sum - m.quantity;
        return sum + m.quantity;
      }, 0);
      feedStock += stock;
    }

    // 4. Chiffre d'affaires du mois
    const monthSales = await this.prisma.sale.aggregate({
      where: {
        exploitation: { tenantId },
        status: { not: 'cancelled' },
        date: { gte: monthStart },
      },
      _sum: { total: true },
    });
    const revenue = monthSales._sum.total || 0;

    // 5. Tendances (comparaison vs hier / semaine derniere)
    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    const yesterdayEnd = new Date(todayEnd);
    yesterdayEnd.setDate(yesterdayEnd.getDate() - 1);

    const yesterdayEggs = await this.prisma.eggCollection.aggregate({
      where: {
        lot: { exploitation: { tenantId } },
        date: { gte: yesterdayStart, lte: yesterdayEnd },
      },
      _sum: { totalCollected: true },
    });
    const eggsYesterday = yesterdayEggs._sum.totalCollected || 0;

    const eggsTrend = eggsYesterday > 0
      ? Math.round(((eggsToday - eggsYesterday) / eggsYesterday) * 1000) / 10
      : 0;

    // 6. Alertes (notifications non lues)
    const alertCount = await this.prisma.notification.count({
      where: { exploitation: { tenantId }, isRead: false },
    });

    return {
      totalAnimals,
      eggsToday,
      eggsTrend,
      feedStock,
      revenue,
      alertCount,
      hasData: totalAnimals > 0 || eggsToday > 0 || feedStock > 0 || revenue > 0,
    };
  }
}