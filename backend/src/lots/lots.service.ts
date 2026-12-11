import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLotDto } from './dto/create-lot.dto';
import { UpdateLotDto } from './dto/update-lot.dto';
import { DeclareMortalityDto } from './dto/declare-mortality.dto';

@Injectable()
export class LotsService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.lot.findMany({
      where: { exploitation: { tenantId } },
      include: {
        site: { select: { id: true, name: true, type: true } },
      },
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: string, tenantId: string) {
    const lot = await this.prisma.lot.findFirst({
      where: { id, exploitation: { tenantId } },
      include: {
        site: { select: { id: true, name: true, type: true } },
        movements: {
          orderBy: { date: 'desc' },
          take: 50,
        },
      },
    });

    if (!lot) {
      throw new NotFoundException('Lot introuvable');
    }

    return lot;
  }

  async create(dto: CreateLotDto, tenantId: string) {
    const exploitation = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exploitation) {
      throw new NotFoundException('Exploitation introuvable');
    }

    if (dto.siteId) {
      const site = await this.prisma.site.findFirst({
        where: { id: dto.siteId, exploitationId: dto.exploitationId },
      });
      if (!site) {
        throw new NotFoundException('Site introuvable');
      }
    }

    return this.prisma.$transaction(async (tx) => {
      const year = new Date().getFullYear();
      const count = await tx.lot.count({
        where: {
          exploitationId: dto.exploitationId,
          code: { startsWith: `LOT-${year}` },
        },
      });
      const code = `LOT-${year}-${String(count + 1).padStart(3, '0')}`;

      const arrivalDate = dto.arrivalDate
        ? new Date(dto.arrivalDate)
        : new Date();

      const lot = await tx.lot.create({
        data: {
          exploitationId: dto.exploitationId,
          siteId: dto.siteId,
          code,
          name: dto.name,
          species: dto.species,
          productionType: dto.productionType,
          breed: dto.breed,
          arrivalDate,
          initialCount: dto.initialCount,
          currentCount: dto.initialCount,
          notes: dto.notes,
        },
      });

      await tx.animalMovement.create({
        data: {
          lotId: lot.id,
          type: 'entry',
          quantity: dto.initialCount,
          date: arrivalDate,
          reason: 'Entrée initiale',
        },
      });

      return lot;
    });
  }

  async update(id: string, dto: UpdateLotDto, tenantId: string) {
    await this.findOne(id, tenantId);

    return this.prisma.lot.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.species !== undefined && { species: dto.species }),
        ...(dto.productionType !== undefined && {
          productionType: dto.productionType,
        }),
        ...(dto.breed !== undefined && { breed: dto.breed }),
        ...(dto.siteId !== undefined && { siteId: dto.siteId || null }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
      include: {
        site: { select: { id: true, name: true, type: true } },
      },
    });
  }

  async declareMortality(
    id: string,
    dto: DeclareMortalityDto,
    tenantId: string,
  ) {
    const lot = await this.findOne(id, tenantId);

    if (lot.currentCount < dto.quantity) {
      throw new BadRequestException(
        `La mortalité (${dto.quantity}) dépasse l'effectif actuel (${lot.currentCount})`,
      );
    }

    const date = dto.date ? new Date(dto.date) : new Date();

    return this.prisma.$transaction(async (tx) => {
      await tx.animalMovement.create({
        data: {
          lotId: id,
          type: 'death',
          quantity: -dto.quantity,
          date,
          reason: dto.reason || 'Mortalité déclarée',
        },
      });

      return tx.lot.update({
        where: { id },
        data: {
          currentCount: { decrement: dto.quantity },
        },
        include: {
          site: { select: { id: true, name: true, type: true } },
        },
      });
    });
  }

  async findMovements(id: string, tenantId: string) {
    await this.findOne(id, tenantId);

    return this.prisma.animalMovement.findMany({
      where: { lotId: id },
      orderBy: { date: 'desc' },
      take: 100,
    });
  }
}