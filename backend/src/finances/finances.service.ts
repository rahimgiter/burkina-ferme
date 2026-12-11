import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { CreateRevenueDto } from './dto/create-revenue.dto';
import { ClosePeriodDto } from './dto/close-period.dto';

export interface FinanceStats {
  from: string;
  to: string;
  totalExpenses: number;
  totalRevenues: number;
  totalSales: number;
  totalPaidSales: number;
  grossMargin: number;
  netResult: number;
  expensesByCategory: { category: string; amount: number }[];
  revenuesByCategory: { category: string; amount: number }[];
}

@Injectable()
export class FinancesService {
  constructor(private prisma: PrismaService) {}

  private rangeWhere(from?: string, to?: string) {
    const where: any = {};
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }
    return where;
  }

  async findExpenses(tenantId: string, from?: string, to?: string) {
    return this.prisma.expense.findMany({
      where: { exploitation: { tenantId }, ...this.rangeWhere(from, to) },
      orderBy: { date: 'desc' },
      take: 200,
    });
  }

  async findRevenues(tenantId: string, from?: string, to?: string) {
    return this.prisma.revenue.findMany({
      where: { exploitation: { tenantId }, ...this.rangeWhere(from, to) },
      orderBy: { date: 'desc' },
      take: 200,
    });
  }

  async createExpense(dto: CreateExpenseDto, tenantId: string, userId: string) {
    const exp = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    const date = new Date(dto.date);
    if (isNaN(date.getTime())) throw new BadRequestException('Date invalide');

    return this.prisma.expense.create({
      data: {
        exploitationId: dto.exploitationId,
        date,
        category: dto.category,
        amount: dto.amount,
        description: dto.description,
        reference: dto.reference,
        createdById: userId,
      },
    });
  }

  async createRevenue(dto: CreateRevenueDto, tenantId: string, userId: string) {
    const exp = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    const date = new Date(dto.date);
    if (isNaN(date.getTime())) throw new BadRequestException('Date invalide');

    return this.prisma.revenue.create({
      data: {
        exploitationId: dto.exploitationId,
        date,
        category: dto.category,
        amount: dto.amount,
        description: dto.description,
        reference: dto.reference,
        createdById: userId,
      },
    });
  }

  async getStats(tenantId: string, from?: string, to?: string): Promise<FinanceStats> {
    const range = this.rangeWhere(from, to);

    const [expenses, revenues, sales] = await Promise.all([
      this.prisma.expense.findMany({
        where: { exploitation: { tenantId }, ...range },
      }),
      this.prisma.revenue.findMany({
        where: { exploitation: { tenantId }, ...range },
      }),
      this.prisma.sale.findMany({
        where: {
          exploitation: { tenantId },
          status: { not: 'cancelled' },
          ...range,
        },
        select: { total: true, paidAmount: true },
      }),
    ]);

    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const totalRevenues = revenues.reduce((s, r) => s + r.amount, 0);
    const totalSales = sales.reduce((s, x) => s + x.total, 0);
    const totalPaidSales = sales.reduce((s, x) => s + x.paidAmount, 0);

    // Marge brute = recettes (ventes + manuelles) - depenses
    const grossMargin = totalSales + totalRevenues - totalExpenses;
    // Resultat net similaire mais on pourrait retirer les impots plus tard
    const netResult = grossMargin;

    const expByCat = new Map<string, number>();
    for (const e of expenses) {
      expByCat.set(e.category, (expByCat.get(e.category) || 0) + e.amount);
    }
    const revByCat = new Map<string, number>();
    for (const r of revenues) {
      revByCat.set(r.category, (revByCat.get(r.category) || 0) + r.amount);
    }

    return {
      from: from || '',
      to: to || '',
      totalExpenses,
      totalRevenues,
      totalSales,
      totalPaidSales,
      grossMargin,
      netResult,
      expensesByCategory: Array.from(expByCat.entries())
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount),
      revenuesByCategory: Array.from(revByCat.entries())
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount),
    };
  }

  async listClosures(tenantId: string) {
    return this.prisma.periodClosure.findMany({
      where: { exploitation: { tenantId } },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });
  }

  async closePeriod(dto: ClosePeriodDto, tenantId: string, userId: string) {
    const exp = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    const existing = await this.prisma.periodClosure.findFirst({
      where: {
        exploitationId: dto.exploitationId,
        year: dto.year,
        month: dto.month,
      },
    });
    if (existing) {
      throw new BadRequestException('Cette periode est deja cloturee');
    }

    return this.prisma.periodClosure.create({
      data: {
        exploitationId: dto.exploitationId,
        year: dto.year,
        month: dto.month,
        closedById: userId,
        notes: dto.notes,
      },
    });
  }

  async isPeriodClosed(
    exploitationId: string,
    date: Date,
  ): Promise<boolean> {
    const closure = await this.prisma.periodClosure.findFirst({
      where: {
        exploitationId,
        year: date.getFullYear(),
        month: date.getMonth() + 1,
      },
    });
    return !!closure;
  }
}