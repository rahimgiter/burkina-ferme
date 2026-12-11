import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEquipmentDto } from './dto/create-equipment.dto';
import { UpdateEquipmentDto } from './dto/update-equipment.dto';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';

@Injectable()
export class EquipementsService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.equipment.findMany({
      where: { exploitation: { tenantId } },
      include: {
        site: { select: { id: true, name: true, type: true } },
        maintenances: {
          where: { nextDueDate: { not: null } },
          orderBy: { nextDueDate: 'desc' },
          take: 1,
        },
        _count: { select: { maintenances: true } },
      },
      orderBy: [{ status: 'asc' }, { name: 'asc' }],
    });
  }

  async findOne(id: string, tenantId: string) {
    const eq = await this.prisma.equipment.findFirst({
      where: { id, exploitation: { tenantId } },
      include: {
        site: true,
        maintenances: { orderBy: { date: 'desc' } },
      },
    });
    if (!eq) throw new NotFoundException('Equipement introuvable');
    return eq;
  }

  async create(dto: CreateEquipmentDto, tenantId: string) {
    const exp = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    const existing = await this.prisma.equipment.findFirst({
      where: { exploitationId: dto.exploitationId, code: dto.code },
    });
    if (existing) throw new BadRequestException('Ce code existe deja');

    const acquisitionDate = dto.acquisitionDate ? new Date(dto.acquisitionDate) : null;

    return this.prisma.equipment.create({
      data: {
        exploitationId: dto.exploitationId,
        siteId: dto.siteId,
        code: dto.code,
        name: dto.name,
        category: dto.category,
        brand: dto.brand,
        model: dto.model,
        serialNumber: dto.serialNumber,
        acquisitionDate,
        acquisitionCost: dto.acquisitionCost,
        location: dto.location,
        status: dto.status || 'active',
        notes: dto.notes,
      },
      include: {
        site: { select: { id: true, name: true } },
      },
    });
  }

  async update(id: string, dto: UpdateEquipmentDto, tenantId: string) {
    const eq = await this.prisma.equipment.findFirst({
      where: { id, exploitation: { tenantId } },
    });
    if (!eq) throw new NotFoundException('Equipement introuvable');

    return this.prisma.equipment.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.brand !== undefined && { brand: dto.brand }),
        ...(dto.model !== undefined && { model: dto.model }),
        ...(dto.serialNumber !== undefined && { serialNumber: dto.serialNumber }),
        ...(dto.acquisitionDate !== undefined && {
          acquisitionDate: dto.acquisitionDate ? new Date(dto.acquisitionDate) : null,
        }),
        ...(dto.acquisitionCost !== undefined && { acquisitionCost: dto.acquisitionCost }),
        ...(dto.location !== undefined && { location: dto.location }),
        ...(dto.siteId !== undefined && { siteId: dto.siteId || null }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
      include: { site: { select: { id: true, name: true } } },
    });
  }

  async createMaintenance(dto: CreateMaintenanceDto, tenantId: string) {
    const eq = await this.prisma.equipment.findFirst({
      where: { id: dto.equipmentId, exploitation: { tenantId } },
    });
    if (!eq) throw new NotFoundException('Equipement introuvable');

    const date = new Date(dto.date);
    if (isNaN(date.getTime())) throw new BadRequestException('Date invalide');

    const nextDueDate = dto.nextDueDate ? new Date(dto.nextDueDate) : null;

    // Si la maintenance est corrective (panne), on passe l'equipement en "maintenance"
    if (dto.type === 'corrective') {
      await this.prisma.equipment.update({
        where: { id: dto.equipmentId },
        data: { status: 'maintenance' },
      });
    }

    return this.prisma.maintenance.create({
      data: {
        equipmentId: dto.equipmentId,
        type: dto.type,
        date,
        description: dto.description,
        cost: dto.cost,
        performedBy: dto.performedBy,
        partsUsed: dto.partsUsed,
        nextDueDate,
        status: 'completed',
        notes: dto.notes,
      },
    });
  }

  async getUpcomingMaintenances(tenantId: string, days: number = 30) {
    const now = new Date();
    const limit = new Date();
    limit.setDate(limit.getDate() + days);

    return this.prisma.maintenance.findMany({
      where: {
        equipment: { exploitation: { tenantId } },
        nextDueDate: { gte: now, lte: limit },
      },
      include: {
        equipment: { select: { id: true, code: true, name: true } },
      },
      orderBy: { nextDueDate: 'asc' },
    });
  }

  async getStats(tenantId: string) {
    const now = new Date();
    const [equipments, pending] = await Promise.all([
      this.prisma.equipment.findMany({
        where: { exploitation: { tenantId } },
        select: { status: true },
      }),
      this.prisma.maintenance.findMany({
        where: {
          equipment: { exploitation: { tenantId } },
          nextDueDate: { not: null, lt: now },
        },
      }),
    ]);

    const total = equipments.length;
    const active = equipments.filter((e) => e.status === 'active').length;
    const broken = equipments.filter((e) => e.status === 'broken').length;
    const overdueMaintenances = pending.length;

    return { total, active, broken, overdueMaintenances };
  }
}