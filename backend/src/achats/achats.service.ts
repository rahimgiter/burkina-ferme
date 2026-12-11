import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceivePurchaseDto } from './dto/receive-purchase.dto';

@Injectable()
export class AchatsService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, status?: string) {
    return this.prisma.purchaseOrder.findMany({
      where: { exploitation: { tenantId }, ...(status ? { status } : {}) },
      include: {
        supplier: { select: { id: true, name: true } },
        _count: { select: { lines: true, receptions: true } },
      },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: string, tenantId: string) {
    const po = await this.prisma.purchaseOrder.findFirst({
      where: { id, exploitation: { tenantId } },
      include: {
        supplier: true,
        lines: { include: { item: { select: { id: true, name: true, unit: true } } } },
        receptions: { orderBy: { date: 'desc' } },
      },
    });
    if (!po) throw new NotFoundException('Commande introuvable');
    return po;
  }

  async create(dto: CreatePurchaseOrderDto, tenantId: string) {
    const exp = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    if (dto.supplierId) {
      const sup = await this.prisma.supplier.findFirst({
        where: { id: dto.supplierId, exploitationId: dto.exploitationId },
      });
      if (!sup) throw new NotFoundException('Fournisseur introuvable');
    }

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
    if (discount > subtotal) throw new BadRequestException('Remise superieure au sous-total');
    const total = subtotal - discount;

    // Generer le numero
    const year = new Date().getFullYear();
    const prefix = `CMD-${year}-`;
    const existing = await this.prisma.purchaseOrder.findMany({
      where: { exploitationId: dto.exploitationId, number: { startsWith: prefix } },
      select: { number: true },
      orderBy: { number: 'desc' },
      take: 1,
    });
    let nextSeq = 1;
    if (existing.length > 0) {
      nextSeq = parseInt(existing[0].number.split('-')[2]) + 1;
    }
    const number = `${prefix}${String(nextSeq).padStart(4, '0')}`;

    const date = dto.date ? new Date(dto.date) : new Date();
    const expectedDate = dto.expectedDate ? new Date(dto.expectedDate) : null;

    return this.prisma.purchaseOrder.create({
      data: {
        exploitationId: dto.exploitationId,
        supplierId: dto.supplierId,
        number,
        date,
        expectedDate,
        subtotal,
        discount,
        total,
        notes: dto.notes,
        status: 'draft',
        lines: { create: lines },
      },
      include: { supplier: true, lines: true },
    });
  }

  async send(id: string, tenantId: string) {
    const po = await this.findOne(id, tenantId);
    if (po.status !== 'draft') throw new BadRequestException('Seule une commande en brouillon peut etre envoyee');
    return this.prisma.purchaseOrder.update({
      where: { id },
      data: { status: 'sent' },
    });
  }

  /**
   * Receptionne la commande (partielle ou totale).
   * Cree :
   * - un PurchaseReception (historique)
   * - des mouvements de stock en entree (si itemId renseigne)
   * - une depense pour la valeur recue (si totalReception > 0)
   * Met a jour receivedQty sur chaque ligne et le statut de la commande.
   */
  async receive(
    id: string,
    dto: ReceivePurchaseDto,
    tenantId: string,
    userId: string,
  ) {
    const po = await this.findOne(id, tenantId);
    if (po.status === 'received' || po.status === 'cancelled') {
      throw new BadRequestException('Cette commande ne peut plus etre receptionnee');
    }

    // Verifier les quantites
    let totalReceived = 0;
    const lineUpdates: { lineId: string; newQty: number; itemId: string | null; description: string; unitPrice: number; receivedNow: number }[] = [];

    for (const rLine of dto.lines) {
      const line = po.lines.find((l) => l.id === rLine.lineId);
      if (!line) throw new NotFoundException(`Ligne ${rLine.lineId} introuvable`);

      const remaining = line.quantity - line.receivedQty;
      if (rLine.receivedQty > remaining) {
        throw new BadRequestException(
          `Ligne "${line.description}" : reception (${rLine.receivedQty}) superieure au reste (${remaining})`,
        );
      }

      if (rLine.receivedQty > 0) {
        lineUpdates.push({
          lineId: line.id,
          newQty: line.receivedQty + rLine.receivedQty,
          itemId: line.itemId,
          description: line.description,
          unitPrice: line.unitPrice,
          receivedNow: rLine.receivedQty,
        });
        totalReceived += rLine.receivedQty * line.unitPrice;
      }
    }

    const receptionDate = new Date(dto.date);
    if (isNaN(receptionDate.getTime())) throw new BadRequestException('Date invalide');

    return this.prisma.$transaction(async (tx) => {
      // 1. Enregistrer la reception
      await tx.purchaseReception.create({
        data: {
          purchaseOrderId: id,
          date: receptionDate,
          notes: dto.notes,
        },
      });

      // 2. Mettre a jour les lignes + creer mouvements de stock
      for (const lu of lineUpdates) {
        await tx.purchaseLine.update({
          where: { id: lu.lineId },
          data: { receivedQty: lu.newQty },
        });

        if (lu.itemId) {
          await tx.stockMovement.create({
            data: {
              itemId: lu.itemId,
              siteId: dto.siteId,
              type: 'entry',
              quantity: lu.receivedNow,
              unitCost: lu.unitPrice,
              date: receptionDate,
              reason: `Reception ${po.number}`,
              reference: po.number,
              createdById: userId,
            },
          });
        }
      }

      // 3. Creer une depense si totalReceived > 0
      if (totalReceived > 0) {
        await tx.expense.create({
          data: {
            exploitationId: po.exploitationId,
            date: receptionDate,
            category: 'divers',
            amount: Math.round(totalReceived),
            description: `Reception commande ${po.number}`,
            reference: po.number,
            createdById: userId,
          },
        });
      }

      // 4. Determiner le nouveau statut
      const updatedLines = await tx.purchaseLine.findMany({
        where: { purchaseOrderId: id },
      });
      const allReceived = updatedLines.every((l) => l.receivedQty >= l.quantity);
      const someReceived = updatedLines.some((l) => l.receivedQty > 0);

      const newStatus = allReceived ? 'received' : someReceived ? 'partial' : 'sent';

      return tx.purchaseOrder.update({
        where: { id },
        data: {
          status: newStatus,
          receivedAt: allReceived ? receptionDate : undefined,
        },
        include: {
          supplier: true,
          lines: { include: { item: { select: { id: true, name: true, unit: true } } } },
          receptions: { orderBy: { date: 'desc' } },
        },
      });
    });
  }

  async cancel(id: string, tenantId: string) {
    const po = await this.findOne(id, tenantId);
    if (po.status === 'received') throw new BadRequestException('Impossible d\'annuler une commande recue');
    return this.prisma.purchaseOrder.update({
      where: { id },
      data: { status: 'cancelled', cancelledAt: new Date() },
    });
  }

  async getStats(tenantId: string) {
    const orders = await this.prisma.purchaseOrder.findMany({
      where: { exploitation: { tenantId }, status: { not: 'cancelled' } },
      select: { total: true, status: true, date: true },
    });

    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const totalPurchases = orders.reduce((s, x) => s + x.total, 0);
    const monthPurchases = orders
      .filter((o) => new Date(o.date) >= firstOfMonth)
      .reduce((s, x) => s + x.total, 0);

    const countDraft = orders.filter((o) => o.status === 'draft').length;
    const countSent = orders.filter((o) => o.status === 'sent').length;
    const countPartial = orders.filter((o) => o.status === 'partial').length;
    const countReceived = orders.filter((o) => o.status === 'received').length;

    return {
      totalPurchases,
      monthPurchases,
      countDraft,
      countSent,
      countPartial,
      countReceived,
      count: orders.length,
    };
  }
}