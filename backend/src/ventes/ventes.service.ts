import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Injectable()
export class VentesService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, status?: string) {
    return this.prisma.sale.findMany({
      where: {
        exploitation: { tenantId },
        ...(status ? { status } : {}),
      },
      include: {
        client: { select: { id: true, name: true, phone: true } },
        _count: { select: { lines: true } },
      },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: string, tenantId: string) {
    const sale = await this.prisma.sale.findFirst({
      where: { id, exploitation: { tenantId } },
      include: {
        client: true,
        lines: { orderBy: { description: 'asc' } },
        payments: { orderBy: { date: 'desc' } },
      },
    });
    if (!sale) throw new NotFoundException('Vente introuvable');
    return sale;
  }

  /**
   * Cree une vente avec ses lignes.
   * Numero FAC-YYYY-NNNN continu par exploitation.
   * Statut initial : pending (impayee) ou paid (si total = 0).
   */
  async create(dto: CreateSaleDto, tenantId: string) {
    const exploitation = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exploitation) throw new NotFoundException('Exploitation introuvable');

    if (dto.clientId) {
      const client = await this.prisma.client.findFirst({
        where: { id: dto.clientId, exploitationId: dto.exploitationId },
      });
      if (!client) throw new NotFoundException('Client introuvable');
    }

    // Calcul des totaux
    let subtotal = 0;
    const lines = dto.lines.map((l) => {
      const lineTotal = Math.round(l.quantity * l.unitPrice);
      subtotal += lineTotal;
      return {
        itemId: l.itemId,
        description: l.description,
        quantity: l.quantity,
        unitPrice: Math.round(l.unitPrice),
        lineTotal,
      };
    });

    const discount = dto.discount || 0;
    const taxRate = dto.taxRate || 0;
    const afterDiscount = subtotal - discount;
    if (afterDiscount < 0) {
      throw new BadRequestException('La remise depasse le sous-total');
    }
    const taxAmount = Math.round((afterDiscount * taxRate) / 100);
    const total = afterDiscount + taxAmount;

    // Generation du numero
    const year = new Date().getFullYear();
    const prefix = `FAC-${year}-`;
    const existing = await this.prisma.sale.findMany({
      where: {
        exploitationId: dto.exploitationId,
        number: { startsWith: prefix },
      },
      select: { number: true },
      orderBy: { number: 'desc' },
      take: 1,
    });
    let nextSeq = 1;
    if (existing.length > 0) {
      const lastSeq = parseInt(existing[0].number.split('-')[2]);
      nextSeq = lastSeq + 1;
    }
    const number = `${prefix}${String(nextSeq).padStart(4, '0')}`;

    const date = dto.date ? new Date(dto.date) : new Date();
    const dueDate = dto.dueDate ? new Date(dto.dueDate) : null;

    return this.prisma.sale.create({
      data: {
        exploitationId: dto.exploitationId,
        clientId: dto.clientId,
        number,
        date,
        dueDate,
        subtotal,
        discount,
        taxRate,
        taxAmount,
        total,
        paidAmount: 0,
        status: total === 0 ? 'paid' : 'pending',
        notes: dto.notes,
        lines: {
          create: lines,
        },
      },
      include: {
        client: true,
        lines: true,
        payments: true,
      },
    });
  }

  /**
   * Enregistre un paiement (statut de suivi, pas de flux financier).
   * Met a jour paidAmount et status.
   */
  async recordPayment(
    saleId: string,
    dto: CreatePaymentDto,
    tenantId: string,
  ) {
    const sale = await this.findOne(saleId, tenantId);

    if (sale.status === 'cancelled') {
      throw new BadRequestException('Impossible de payer une vente annulee');
    }

    const remaining = sale.total - sale.paidAmount;
    if (dto.amount > remaining) {
      throw new BadRequestException(
        `Montant (${dto.amount}) superieur au reste a payer (${remaining})`,
      );
    }

    const date = dto.date ? new Date(dto.date) : new Date();

    return this.prisma.$transaction(async (tx) => {
      await tx.salePayment.create({
        data: {
          saleId,
          amount: dto.amount,
          method: dto.method,
          reference: dto.reference,
          date,
          notes: dto.notes,
        },
      });

      const newPaid = sale.paidAmount + dto.amount;
      const newStatus =
        newPaid >= sale.total ? 'paid' : newPaid > 0 ? 'partial' : 'pending';

      return tx.sale.update({
        where: { id: saleId },
        data: {
          paidAmount: newPaid,
          status: newStatus,
        },
        include: {
          client: true,
          lines: true,
          payments: { orderBy: { date: 'desc' } },
        },
      });
    });
  }

  async cancel(saleId: string, tenantId: string) {
    const sale = await this.findOne(saleId, tenantId);
    if (sale.status === 'cancelled') {
      throw new BadRequestException('Vente deja annulee');
    }
    return this.prisma.sale.update({
      where: { id: saleId },
      data: {
        status: 'cancelled',
        cancelledAt: new Date(),
      },
    });
  }

  async getStats(tenantId: string) {
    const sales = await this.prisma.sale.findMany({
      where: { exploitation: { tenantId }, status: { not: 'cancelled' } },
      select: {
        total: true,
        paidAmount: true,
        status: true,
        date: true,
      },
    });

    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const totalSales = sales.reduce((s, x) => s + x.total, 0);
    const totalPaid = sales.reduce((s, x) => s + x.paidAmount, 0);
    const totalPending = totalSales - totalPaid;

    const monthSales = sales
      .filter((s) => new Date(s.date) >= firstOfMonth)
      .reduce((s, x) => s + x.total, 0);

    const countPaid = sales.filter((s) => s.status === 'paid').length;
    const countPartial = sales.filter((s) => s.status === 'partial').length;
    const countPending = sales.filter((s) => s.status === 'pending').length;

    return {
      totalSales,
      totalPaid,
      totalPending,
      monthSales,
      countPaid,
      countPartial,
      countPending,
      count: sales.length,
    };
  }
}