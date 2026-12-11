import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIncubatorDto } from './dto/create-incubator.dto';
import { UpdateIncubatorDto } from './dto/update-incubator.dto';
import { CreateCycleDto } from './dto/create-cycle.dto';
import { RecordMirageDto } from './dto/record-mirage.dto';
import { RecordHatchDto } from './dto/record-hatch.dto';
import { INCUBATION_DAYS } from './incubation.constants';

@Injectable()
export class IncubationService {
  constructor(private prisma: PrismaService) {}

  // ==================== INCUBATORS ====================

  async findIncubators(tenantId: string) {
    return this.prisma.incubator.findMany({
      where: { exploitation: { tenantId } },
      include: {
        _count: {
          select: { cycles: { where: { status: 'incubating' } } },
        },
      },
      orderBy: { code: 'asc' },
    });
  }

  async createIncubator(dto: CreateIncubatorDto, tenantId: string) {
    const exp = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    const existing = await this.prisma.incubator.findFirst({
      where: { exploitationId: dto.exploitationId, code: dto.code },
    });
    if (existing) throw new BadRequestException('Ce code existe deja');

    return this.prisma.incubator.create({
      data: {
        exploitationId: dto.exploitationId,
        code: dto.code,
        name: dto.name,
        capacity: dto.capacity,
        location: dto.location,
        status: dto.status || 'active',
        notes: dto.notes,
      },
    });
  }

  async updateIncubator(id: string, dto: UpdateIncubatorDto, tenantId: string) {
    const inc = await this.prisma.incubator.findFirst({
      where: { id, exploitation: { tenantId } },
    });
    if (!inc) throw new NotFoundException('Couveuse introuvable');

    return this.prisma.incubator.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.capacity !== undefined && { capacity: dto.capacity }),
        ...(dto.location !== undefined && { location: dto.location }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
    });
  }

  // ==================== CYCLES ====================

  async findCycles(tenantId: string, status?: string) {
    return this.prisma.incubationCycle.findMany({
      where: {
        exploitation: { tenantId },
        ...(status ? { status } : {}),
      },
      include: {
        incubator: { select: { id: true, code: true, name: true } },
      },
      orderBy: [{ status: 'asc' }, { startedAt: 'desc' }],
    });
  }

  async findOneCycle(id: string, tenantId: string) {
    const cycle = await this.prisma.incubationCycle.findFirst({
      where: { id, exploitation: { tenantId } },
      include: {
        incubator: true,
      },
    });
    if (!cycle) throw new NotFoundException('Cycle introuvable');
    return cycle;
  }

  async createCycle(dto: CreateCycleDto, tenantId: string, userId: string) {
    const exp = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    const incubator = await this.prisma.incubator.findFirst({
      where: { id: dto.incubatorId, exploitationId: dto.exploitationId },
    });
    if (!incubator) throw new NotFoundException('Couveuse introuvable');
    if (incubator.status !== 'active') {
      throw new BadRequestException('La couveuse n\'est pas active');
    }

    // Verifier que la couveuse a la capacite suffisante
    const activeCycles = await this.prisma.incubationCycle.findMany({
      where: { incubatorId: dto.incubatorId, status: 'incubating' },
    });
    const usedCapacity = activeCycles.reduce((s, c) => s + c.eggCount, 0);
    if (usedCapacity + dto.eggCount > incubator.capacity) {
      throw new BadRequestException(
        `Capacite depassee : ${incubator.capacity - usedCapacity} oeufs disponibles`,
      );
    }

    const startedAt = new Date(dto.startedAt);
    if (isNaN(startedAt.getTime())) {
      throw new BadRequestException('Date de mise en incubation invalide');
    }

    const incubationDays = dto.incubationDays || INCUBATION_DAYS[dto.species] || 21;
    const expectedHatchDate = new Date(startedAt);
    expectedHatchDate.setDate(expectedHatchDate.getDate() + incubationDays);

    // Generer le code
    const year = startedAt.getFullYear();
    const prefix = `INC-${year}-`;
    const existing = await this.prisma.incubationCycle.findMany({
      where: {
        exploitationId: dto.exploitationId,
        code: { startsWith: prefix },
      },
      select: { code: true },
      orderBy: { code: 'desc' },
      take: 1,
    });
    let nextSeq = 1;
    if (existing.length > 0) {
      nextSeq = parseInt(existing[0].code.split('-')[2]) + 1;
    }
    const code = `${prefix}${String(nextSeq).padStart(3, '0')}`;

    return this.prisma.incubationCycle.create({
      data: {
        exploitationId: dto.exploitationId,
        incubatorId: dto.incubatorId,
        code,
        species: dto.species,
        eggOrigin: dto.eggOrigin,
        eggCount: dto.eggCount,
        incubationDays,
        startedAt,
        expectedHatchDate,
        notes: dto.notes,
        createdById: userId,
      },
      include: { incubator: true },
    });
  }

  async recordMirage(
    id: string,
    dto: RecordMirageDto,
    tenantId: string,
  ) {
    const cycle = await this.findOneCycle(id, tenantId);
    if (cycle.status !== 'incubating') {
      throw new BadRequestException('Ce cycle n\'est pas en cours');
    }
    if (cycle.mirageDate) {
      throw new BadRequestException('Le mirage a deja ete enregistre');
    }

    if (dto.fertileEggs + dto.discardedEggs > cycle.eggCount) {
      throw new BadRequestException(
        `Le total (${dto.fertileEggs + dto.discardedEggs}) depasse les ${cycle.eggCount} oeufs mis en incubation`,
      );
    }

    const mirageDate = new Date(dto.mirageDate);
    if (isNaN(mirageDate.getTime())) {
      throw new BadRequestException('Date de mirage invalide');
    }

    return this.prisma.incubationCycle.update({
      where: { id },
      data: {
        mirageDate,
        fertileEggs: dto.fertileEggs,
        discardedEggs: dto.discardedEggs,
        mirageNotes: dto.notes,
      },
      include: { incubator: true },
    });
  }

  async recordHatch(
    id: string,
    dto: RecordHatchDto,
    tenantId: string,
    userId: string,
  ) {
    const cycle = await this.findOneCycle(id, tenantId);
    if (cycle.status !== 'incubating') {
      throw new BadRequestException('Ce cycle n\'est pas en cours');
    }

    const total = dto.hatchedCount + dto.weakCount + dto.deadInShell;
    if (total > cycle.eggCount) {
      throw new BadRequestException(
        `Le total (${total}) depasse les ${cycle.eggCount} oeufs mis en incubation`,
      );
    }

    const hatchedAt = new Date(dto.hatchedAt);
    if (isNaN(hatchedAt.getTime())) {
      throw new BadRequestException('Date d\'eclosion invalide');
    }

    return this.prisma.$transaction(async (tx) => {
      // Creer le lot de poussins si demande et hatchedCount > 0
      let createdLotId: string | undefined;
      if (dto.createLot && dto.hatchedCount > 0) {
        const year = hatchedAt.getFullYear();
        const prefix = `LOT-${year}-`;
        const existingLots = await tx.lot.findMany({
          where: {
            exploitationId: cycle.exploitationId,
            code: { startsWith: prefix },
          },
          select: { code: true },
          orderBy: { code: 'desc' },
          take: 1,
        });
        let nextSeq = 1;
        if (existingLots.length > 0) {
          nextSeq = parseInt(existingLots[0].code.split('-')[2]) + 1;
        }
        const lotCode = `${prefix}${String(nextSeq).padStart(3, '0')}`;

        const lot = await tx.lot.create({
          data: {
            exploitationId: cycle.exploitationId,
            siteId: dto.lotSiteId,
            code: lotCode,
            name: dto.lotName || `Poussins ${cycle.code}`,
            species: cycle.species,
            productionType: 'chair',
            arrivalDate: hatchedAt,
            initialCount: dto.hatchedCount,
            currentCount: dto.hatchedCount,
            notes: `Issu du cycle d'incubation ${cycle.code}`,
          },
        });

        await tx.animalMovement.create({
          data: {
            lotId: lot.id,
            type: 'entry',
            quantity: dto.hatchedCount,
            date: hatchedAt,
            reason: `Eclosion cycle ${cycle.code}`,
          },
        });

        createdLotId = lot.id;
      }

      return tx.incubationCycle.update({
        where: { id },
        data: {
          status: 'completed',
          hatchedAt,
          hatchedCount: dto.hatchedCount,
          weakCount: dto.weakCount,
          deadInShell: dto.deadInShell,
          hatchNotes: dto.notes,
          createdLotId,
        },
        include: { incubator: true },
      });
    });
  }

  async getStats(tenantId: string) {
    const cycles = await this.prisma.incubationCycle.findMany({
      where: { exploitation: { tenantId } },
      select: {
        status: true,
        eggCount: true,
        fertileEggs: true,
        hatchedCount: true,
        mirageDate: true,
      },
    });

    const incubating = cycles.filter((c) => c.status === 'incubating').length;
    const completed = cycles.filter((c) => c.status === 'completed');
    const withMirage = cycles.filter((c) => c.mirageDate !== null);

    // Taux moyen d'eclosion sur les cycles completes
    let totalEggs = 0;
    let totalHatched = 0;
    for (const c of completed) {
      totalEggs += c.eggCount;
      totalHatched += c.hatchedCount || 0;
    }
    const avgHatchRate = totalEggs > 0 ? (totalHatched / totalEggs) * 100 : 0;

    // Taux moyen de fertilite sur les cycles avec mirage
    let totalMirageEggs = 0;
    let totalFertile = 0;
    for (const c of withMirage) {
      totalMirageEggs += c.eggCount;
      totalFertile += c.fertileEggs || 0;
    }
    const avgFertilityRate = totalMirageEggs > 0 ? (totalFertile / totalMirageEggs) * 100 : 0;

    return {
      incubating,
      completed: completed.length,
      avgHatchRate: Math.round(avgHatchRate * 10) / 10,
      avgFertilityRate: Math.round(avgFertilityRate * 10) / 10,
      totalHatched,
    };
  }
}