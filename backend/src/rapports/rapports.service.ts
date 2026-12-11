import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { buildPeriod, eachDay, variation } from './period.utils';

@Injectable()
export class RapportsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Vue d'ensemble : KPIs globaux avec comparaison periode precedente.
   */
  async overview(tenantId: string, from?: string, to?: string) {
    const periods = buildPeriod(from, to);

    const [current, previous] = await Promise.all([
      this.computeOverviewForPeriod(tenantId, periods.current.from, periods.current.to),
      this.computeOverviewForPeriod(tenantId, periods.previous.from, periods.previous.to),
    ]);

    return {
      period: {
        from: periods.current.from,
        to: periods.current.to,
        label: periods.current.label,
        previousLabel: periods.previous.label,
      },
      kpis: {
        revenue: {
          value: current.revenue,
          previous: previous.revenue,
          variation: variation(current.revenue, previous.revenue),
        },
        expenses: {
          value: current.expenses,
          previous: previous.expenses,
          variation: variation(current.expenses, previous.expenses),
        },
        margin: {
          value: current.margin,
          previous: previous.margin,
          variation: variation(current.margin, previous.margin),
        },
        eggsCollected: {
          value: current.eggsCollected,
          previous: previous.eggsCollected,
          variation: variation(current.eggsCollected, previous.eggsCollected),
        },
      },
      chart: current.dailyChart,
    };
  }

  private async computeOverviewForPeriod(tenantId: string, from: Date, to: Date) {
    const [sales, revenues, expenses, eggs, dailyData] = await Promise.all([
      this.prisma.sale.findMany({
        where: {
          exploitation: { tenantId },
          status: { not: 'cancelled' },
          date: { gte: from, lte: to },
        },
        select: { total: true, date: true },
      }),
      this.prisma.revenue.findMany({
        where: {
          exploitation: { tenantId },
          date: { gte: from, lte: to },
        },
        select: { amount: true, date: true },
      }),
      this.prisma.expense.findMany({
        where: {
          exploitation: { tenantId },
          date: { gte: from, lte: to },
        },
        select: { amount: true, date: true },
      }),
      this.prisma.eggCollection.findMany({
        where: {
          lot: { exploitation: { tenantId } },
          date: { gte: from, lte: to },
        },
        select: { totalCollected: true, date: true },
      }),
      this.buildDailyChart(tenantId, from, to),
    ]);

    const salesTotal = sales.reduce((s, x) => s + x.total, 0);
    const revenueTotal = revenues.reduce((s, x) => s + x.amount, 0);
    const revenue = salesTotal + revenueTotal;
    const expensesTotal = expenses.reduce((s, x) => s + x.amount, 0);
    const margin = revenue - expensesTotal;
    const eggsCollected = eggs.reduce((s, x) => s + x.totalCollected, 0);

    return {
      revenue,
      expenses: expensesTotal,
      margin,
      eggsCollected,
      dailyChart: dailyData,
    };
  }

  private async buildDailyChart(tenantId: string, from: Date, to: Date) {
    const days = eachDay(from, to);

    // Limiter a 90 jours pour le graphique
    const limitedDays = days.length > 90 ? days.slice(-90) : days;

    const [sales, revenues, expenses] = await Promise.all([
      this.prisma.sale.findMany({
        where: {
          exploitation: { tenantId },
          status: { not: 'cancelled' },
          date: { gte: from, lte: to },
        },
        select: { total: true, date: true },
      }),
      this.prisma.revenue.findMany({
        where: {
          exploitation: { tenantId },
          date: { gte: from, lte: to },
        },
        select: { amount: true, date: true },
      }),
      this.prisma.expense.findMany({
        where: {
          exploitation: { tenantId },
          date: { gte: from, lte: to },
        },
        select: { amount: true, date: true },
      }),
    ]);

    return limitedDays.map((day) => {
      const dayStart = new Date(day);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);

      const daySales = sales
        .filter((s) => {
          const d = new Date(s.date);
          return d >= dayStart && d <= dayEnd;
        })
        .reduce((sum, x) => sum + x.total, 0);

      const dayRevenues = revenues
        .filter((r) => {
          const d = new Date(r.date);
          return d >= dayStart && d <= dayEnd;
        })
        .reduce((sum, x) => sum + x.amount, 0);

      const dayExpenses = expenses
        .filter((e) => {
          const d = new Date(e.date);
          return d >= dayStart && d <= dayEnd;
        })
        .reduce((sum, x) => sum + x.amount, 0);

      return {
        date: day.toISOString().slice(0, 10),
        label: day.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
        recettes: daySales + dayRevenues,
        depenses: dayExpenses,
      };
    });
  }

  /**
   * Rapport Ventes : CA, top clients, top produits, evolution.
   */
  async ventes(tenantId: string, from?: string, to?: string) {
    const periods = buildPeriod(from, to);

    const sales = await this.prisma.sale.findMany({
      where: {
        exploitation: { tenantId },
        status: { not: 'cancelled' },
        date: { gte: periods.current.from, lte: periods.current.to },
      },
      include: {
        client: { select: { id: true, name: true } },
        lines: { select: { description: true, quantity: true, lineTotal: true } },
      },
    });

    const total = sales.reduce((s, x) => s + x.total, 0);
    const paid = sales.reduce((s, x) => s + x.paidAmount, 0);
    const unpaid = total - paid;

    // Top clients
    const byClient = new Map<string, { name: string; total: number; count: number }>();
    for (const s of sales) {
      const key = s.client?.id || 'anonymous';
      const name = s.client?.name || 'Client anonyme';
      const entry = byClient.get(key) || { name, total: 0, count: 0 };
      entry.total += s.total;
      entry.count += 1;
      byClient.set(key, entry);
    }

    const topClients = Array.from(byClient.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    // Top produits (par description de ligne)
    const byProduct = new Map<string, { description: string; quantity: number; total: number }>();
    for (const s of sales) {
      for (const l of s.lines) {
        const key = l.description.toLowerCase();
        const entry = byProduct.get(key) || { description: l.description, quantity: 0, total: 0 };
        entry.quantity += l.quantity;
        entry.total += l.lineTotal;
        byProduct.set(key, entry);
      }
    }

    const topProducts = Array.from(byProduct.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    // Evolution par jour
    const dailyMap = new Map<string, number>();
    for (const s of sales) {
      const key = new Date(s.date).toISOString().slice(0, 10);
      dailyMap.set(key, (dailyMap.get(key) || 0) + s.total);
    }

    const daily = Array.from(dailyMap.entries())
      .map(([date, amount]) => ({
        date,
        label: new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
        amount,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      period: {
        from: periods.current.from,
        to: periods.current.to,
        label: periods.current.label,
      },
      summary: {
        total,
        paid,
        unpaid,
        count: sales.length,
        avgTicket: sales.length > 0 ? Math.round(total / sales.length) : 0,
      },
      topClients,
      topProducts,
      daily,
    };
  }

  /**
   * Rapport Production : ponte par jour, taux moyen, par lot.
   */
  async production(tenantId: string, from?: string, to?: string) {
    const periods = buildPeriod(from, to);

    const collections = await this.prisma.eggCollection.findMany({
      where: {
        lot: { exploitation: { tenantId } },
        date: { gte: periods.current.from, lte: periods.current.to },
      },
      include: { lot: { select: { id: true, name: true, currentCount: true } } },
      orderBy: { date: 'asc' },
    });

    const totalEggs = collections.reduce((s, x) => s + x.totalCollected, 0);
    const commercializable = collections.reduce(
      (s, x) => s + (x.totalCollected - x.broken - x.cracked - x.dirty),
      0,
    );
    const sold = collections.reduce((s, x) => s + x.sold, 0);
    const forIncubation = collections.reduce((s, x) => s + x.forIncubation, 0);

    // Par lot
    const byLotMap = new Map<
      string,
      { name: string; total: number; days: number; count: number }
    >();
    for (const c of collections) {
      const key = c.lot.id;
      const entry = byLotMap.get(key) || {
        name: c.lot.name,
        total: 0,
        days: 0,
        count: c.lot.currentCount,
      };
      entry.total += c.totalCollected;
      entry.days += 1;
      byLotMap.set(key, entry);
    }

    const byLot = Array.from(byLotMap.entries()).map(([id, data]) => {
      const avgPerDay = data.days > 0 ? Math.round(data.total / data.days) : 0;
      // Taux de ponte approx : moyenne / effectif
      const layingRate =
        data.count > 0 && data.days > 0
          ? Math.round((data.total / (data.count * data.days)) * 1000) / 10
          : 0;
      return {
        lotId: id,
        lotName: data.name,
        total: data.total,
        days: data.days,
        avgPerDay,
        layingRate,
      };
    });

    byLot.sort((a, b) => b.total - a.total);

    // Evolution par jour
    const dailyMap = new Map<string, number>();
    for (const c of collections) {
      const key = c.date.toISOString().slice(0, 10);
      dailyMap.set(key, (dailyMap.get(key) || 0) + c.totalCollected);
    }

    const daily = Array.from(dailyMap.entries())
      .map(([date, amount]) => ({
        date,
        label: new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
        eggs: amount,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      period: {
        from: periods.current.from,
        to: periods.current.to,
        label: periods.current.label,
      },
      summary: {
        totalEggs,
        commercializable,
        sold,
        forIncubation,
        avgPerDay:
          collections.length > 0
            ? Math.round(totalEggs / new Set(collections.map((c) => c.date.toISOString().slice(0, 10))).size)
            : 0,
      },
      byLot,
      daily,
    };
  }

  /**
   * Rapport Finances : recettes, depenses, marge, top categories.
   */
  async finances(tenantId: string, from?: string, to?: string) {
    const periods = buildPeriod(from, to);

    const [sales, revenues, expenses] = await Promise.all([
      this.prisma.sale.findMany({
        where: {
          exploitation: { tenantId },
          status: { not: 'cancelled' },
          date: { gte: periods.current.from, lte: periods.current.to },
        },
        select: { total: true, date: true },
      }),
      this.prisma.revenue.findMany({
        where: {
          exploitation: { tenantId },
          date: { gte: periods.current.from, lte: periods.current.to },
        },
        select: { amount: true, category: true },
      }),
      this.prisma.expense.findMany({
        where: {
          exploitation: { tenantId },
          date: { gte: periods.current.from, lte: periods.current.to },
        },
        select: { amount: true, category: true },
      }),
    ]);

    const salesTotal = sales.reduce((s, x) => s + x.total, 0);
    const revenueTotal = revenues.reduce((s, x) => s + x.amount, 0);
    const expensesTotal = expenses.reduce((s, x) => s + x.amount, 0);
    const totalRevenue = salesTotal + revenueTotal;
    const margin = totalRevenue - expensesTotal;

    // Par categorie depense
    const expByCat = new Map<string, number>();
    for (const e of expenses) {
      expByCat.set(e.category, (expByCat.get(e.category) || 0) + e.amount);
    }
    const expensesByCategory = Array.from(expByCat.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    // Par categorie recette
    const revByCat = new Map<string, number>();
    for (const r of revenues) {
      revByCat.set(r.category, (revByCat.get(r.category) || 0) + r.amount);
    }
    const revenuesByCategory = Array.from(revByCat.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    return {
      period: {
        from: periods.current.from,
        to: periods.current.to,
        label: periods.current.label,
      },
      summary: {
        salesTotal,
        revenueTotal,
        totalRevenue,
        expensesTotal,
        margin,
        marginRate: totalRevenue > 0 ? Math.round((margin / totalRevenue) * 1000) / 10 : 0,
      },
      expensesByCategory,
      revenuesByCategory,
    };
  }

  /**
   * Rapport Elevage : effectifs, mortalite, naissances.
   */
  async elevage(tenantId: string, from?: string, to?: string) {
    const periods = buildPeriod(from, to);

    const lots = await this.prisma.lot.findMany({
      where: { exploitation: { tenantId } },
      select: {
        id: true,
        name: true,
        species: true,
        initialCount: true,
        currentCount: true,
        isActive: true,
      },
    });

    const movements = await this.prisma.animalMovement.findMany({
      where: {
        lot: { exploitation: { tenantId } },
        date: { gte: periods.current.from, lte: periods.current.to },
      },
      include: { lot: { select: { name: true, species: true } } },
    });

    const totalAnimals = lots.reduce((s, l) => s + l.currentCount, 0);
    const totalInitial = lots.reduce((s, l) => s + l.initialCount, 0);

    // Mouvements par type
    const deaths = movements.filter((m) => m.type === 'death');
    const entries = movements.filter((m) => m.type === 'entry');
    const exits = movements.filter((m) => m.type === 'exit');

    const totalDeaths = Math.abs(deaths.reduce((s, m) => s + m.quantity, 0));
    const totalEntries = entries.reduce((s, m) => s + m.quantity, 0);
    const totalExits = Math.abs(exits.reduce((s, m) => s + m.quantity, 0));

    // Mortalite par lot
    const byLotMap = new Map<string, { name: string; deaths: number; current: number }>();
    for (const lot of lots) {
      byLotMap.set(lot.id, {
        name: lot.name,
        deaths: 0,
        current: lot.currentCount,
      });
    }
    for (const d of deaths) {
      const lot = lots.find((l) => l.name === d.lot.name);
      if (lot) {
        const entry = byLotMap.get(lot.id);
        if (entry) entry.deaths += Math.abs(d.quantity);
      }
    }

    const byLot = Array.from(byLotMap.entries())
      .map(([id, data]) => ({
        lotId: id,
        lotName: data.name,
        deaths: data.deaths,
        current: data.current,
        mortalityRate:
          data.current > 0
            ? Math.round((data.deaths / (data.current + data.deaths)) * 1000) / 10
            : 0,
      }))
      .sort((a, b) => b.mortalityRate - a.mortalityRate);

    return {
      period: {
        from: periods.current.from,
        to: periods.current.to,
        label: periods.current.label,
      },
      summary: {
        totalAnimals,
        totalInitial,
        totalDeaths,
        totalEntries,
        totalExits,
        activeLots: lots.filter((l) => l.isActive).length,
        globalMortalityRate:
          totalInitial > 0
            ? Math.round(((totalInitial - totalAnimals) / totalInitial) * 1000) / 10
            : 0,
      },
      byLot,
    };
  }

  /**
   * Rapport Stocks : valeur, alertes, mouvements.
   */
  async stocks(tenantId: string, from?: string, to?: string) {
    const periods = buildPeriod(from, to);

    const items = await this.prisma.item.findMany({
      where: { exploitation: { tenantId }, isActive: true },
      include: { movements: { select: { type: true, quantity: true, unitCost: true } } },
    });

    let totalValue = 0;
    let lowStockCount = 0;
    const alerts: { name: string; stock: number; minStock: number; unit: string }[] = [];

    for (const item of items) {
      let stock = 0;
      let totalEntryValue = 0;
      let totalEntryQty = 0;

      for (const m of item.movements) {
        if (m.type === 'entry') {
          stock += m.quantity;
          if (m.unitCost) {
            totalEntryValue += m.quantity * m.unitCost;
            totalEntryQty += m.quantity;
          }
        } else if (m.type === 'exit') {
          stock -= m.quantity;
        }
      }

      const cmup = totalEntryQty > 0 ? totalEntryValue / totalEntryQty : 0;
      totalValue += stock * cmup;

      if (item.minStock > 0 && stock <= item.minStock) {
        lowStockCount++;
        alerts.push({
          name: item.name,
          stock: Math.round(stock * 100) / 100,
          minStock: item.minStock,
          unit: item.unit,
        });
      }
    }

    // Mouvements de la periode
    const itemIds = items.map((i) => i.id);
    const movements = await this.prisma.stockMovement.findMany({
      where: {
        itemId: { in: itemIds },
        date: { gte: periods.current.from, lte: periods.current.to },
      },
      include: { item: { select: { name: true, unit: true } } },
    });

    const entriesCount = movements.filter((m) => m.type === 'entry').length;
    const exitsCount = movements.filter((m) => m.type === 'exit').length;

    return {
      period: {
        from: periods.current.from,
        to: periods.current.to,
        label: periods.current.label,
      },
      summary: {
        totalItems: items.length,
        totalValue: Math.round(totalValue),
        lowStockCount,
        entriesCount,
        exitsCount,
        totalMovements: movements.length,
      },
      alerts: alerts.sort((a, b) => a.stock - b.stock),
    };
  }
}