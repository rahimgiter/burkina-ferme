import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { CreateMovementDto } from './dto/create-movement.dto';

export interface ItemWithStock {
  id: string;
  reference: string;
  name: string;
  category: string;
  unit: string;
  minStock: number;
  referencePrice: number | null;
  description: string | null;
  isActive: boolean;
  stock: number;
  cmup: number;
  stockValue: number;
  isLow: boolean;
}

@Injectable()
export class StocksService {
  constructor(private prisma: PrismaService) {}

  /**
   * Calcule le stock et le CMUP a partir de l'historique des mouvements.
   * Regle : stock = somme des quantites. CMUP = total valeur entrees / total quantite entrees.
   */
  private computeStock(
    movements: { type: string; quantity: number; unitCost: number | null }[],
  ): { stock: number; cmup: number } {
    let stock = 0;
    let totalEntryValue = 0;
    let totalEntryQty = 0;

    for (const m of movements) {
      if (m.type === 'entry') {
        stock += m.quantity;
        if (m.unitCost !== null && m.unitCost !== undefined) {
          totalEntryValue += m.quantity * m.unitCost;
          totalEntryQty += m.quantity;
        }
      } else if (m.type === 'exit') {
        stock -= m.quantity;
      } else if (m.type === 'adjustment' || m.type === 'correction') {
        stock += m.quantity;
      }
    }

    const cmup = totalEntryQty > 0 ? totalEntryValue / totalEntryQty : 0;
    return { stock: Math.round(stock * 1000) / 1000, cmup };
  }

  async findAll(tenantId: string): Promise<ItemWithStock[]> {
    const items = await this.prisma.item.findMany({
      where: { exploitation: { tenantId } },
      orderBy: { name: 'asc' },
    });

    if (items.length === 0) return [];

    const itemIds = items.map((i) => i.id);
    const movements = await this.prisma.stockMovement.findMany({
      where: { itemId: { in: itemIds } },
      select: {
        itemId: true,
        type: true,
        quantity: true,
        unitCost: true,
      },
    });

    const byItem = new Map<string, typeof movements>();
    for (const m of movements) {
      const arr = byItem.get(m.itemId) || [];
      arr.push(m);
      byItem.set(m.itemId, arr);
    }

    return items.map((item) => {
      const { stock, cmup } = this.computeStock(byItem.get(item.id) || []);
      const isLow = stock <= item.minStock && item.minStock > 0;
      return {
        ...item,
        stock,
        cmup: Math.round(cmup * 100) / 100,
        stockValue: Math.round(stock * cmup),
        isLow,
      };
    });
  }

  async findOne(id: string, tenantId: string) {
    const item = await this.prisma.item.findFirst({
      where: { id, exploitation: { tenantId } },
      include: {
        movements: {
          orderBy: { date: 'desc' },
          take: 100,
          include: {
            site: { select: { id: true, name: true, type: true } },
          },
        },
      },
    });

    if (!item) throw new NotFoundException('Article introuvable');

    const { stock, cmup } = this.computeStock(item.movements);

    return {
      ...item,
      stock,
      cmup: Math.round(cmup * 100) / 100,
      stockValue: Math.round(stock * cmup),
      isLow: stock <= item.minStock && item.minStock > 0,
    };
  }

  async createItem(dto: CreateItemDto, tenantId: string) {
    const exploitation = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exploitation) throw new NotFoundException('Exploitation introuvable');

    const existing = await this.prisma.item.findFirst({
      where: { exploitationId: dto.exploitationId, reference: dto.reference },
    });
    if (existing) {
      throw new BadRequestException(
        'Un article avec cette reference existe deja',
      );
    }

    return this.prisma.item.create({
      data: {
        exploitationId: dto.exploitationId,
        reference: dto.reference,
        name: dto.name,
        category: dto.category,
        unit: dto.unit,
        minStock: dto.minStock ?? 0,
        referencePrice: dto.referencePrice,
        description: dto.description,
      },
    });
  }

  async updateItem(id: string, dto: UpdateItemDto, tenantId: string) {
    const item = await this.prisma.item.findFirst({
      where: { id, exploitation: { tenantId } },
    });
    if (!item) throw new NotFoundException('Article introuvable');

    return this.prisma.item.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.unit !== undefined && { unit: dto.unit }),
        ...(dto.minStock !== undefined && { minStock: dto.minStock }),
        ...(dto.referencePrice !== undefined && {
          referencePrice: dto.referencePrice,
        }),
        ...(dto.description !== undefined && { description: dto.description }),
      },
    });
  }

  /**
   * Cree un mouvement. Ne modifie JAMAIS le stock directement : le stock
   * est toujours la somme des mouvements (section 8.3 du cahier des charges).
   */
  async createMovement(
    dto: CreateMovementDto,
    tenantId: string,
    userId: string,
  ) {
    const item = await this.prisma.item.findFirst({
      where: { id: dto.itemId, exploitation: { tenantId } },
    });
    if (!item) throw new NotFoundException('Article introuvable');

    if (dto.siteId) {
      const site = await this.prisma.site.findFirst({
        where: { id: dto.siteId, exploitationId: item.exploitationId },
      });
      if (!site) throw new NotFoundException('Site introuvable');
    }

    const date = dto.date ? new Date(dto.date) : new Date();
    if (isNaN(date.getTime())) throw new BadRequestException('Date invalide');

    // Regle metier : pas de sortie qui rend le stock negatif
    if (dto.type === 'exit') {
      const existing = await this.prisma.stockMovement.findMany({
        where: { itemId: dto.itemId },
        select: { type: true, quantity: true, unitCost: true },
      });
      const { stock } = this.computeStock(existing);
      if (dto.quantity > stock) {
        throw new BadRequestException(
          `Stock insuffisant : ${stock} ${item.unit} disponibles`,
        );
      }
    }

    // Regle metier : une entree doit avoir un cout unitaire
    if (dto.type === 'entry' && (dto.unitCost === undefined || dto.unitCost === null)) {
      throw new BadRequestException(
        'Le cout unitaire est obligatoire pour une entree',
      );
    }

    return this.prisma.stockMovement.create({
      data: {
        itemId: dto.itemId,
        siteId: dto.siteId,
        type: dto.type,
        quantity: dto.quantity,
        unitCost: dto.unitCost,
        date,
        reason: dto.reason,
        reference: dto.reference,
        createdById: userId,
      },
    });
  }

  async getStats(tenantId: string) {
    const items = await this.findAll(tenantId);

    const totalItems = items.length;
    const lowStockItems = items.filter((i) => i.isLow).length;
    const totalValue = items.reduce((s, i) => s + i.stockValue, 0);

    // Mouvements des 30 derniers jours
    const since = new Date();
    since.setDate(since.getDate() - 30);
    const itemIds = items.map((i) => i.id);
    const recentMovements = await this.prisma.stockMovement.count({
      where: {
        itemId: { in: itemIds },
        date: { gte: since },
      },
    });

    return {
      totalItems,
      lowStockItems,
      totalValue,
      recentMovements,
    };
  }
}