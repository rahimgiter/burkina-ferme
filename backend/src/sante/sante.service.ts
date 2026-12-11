import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHealthEventDto } from './dto/create-health-event.dto';

export interface WithdrawalStatus {
  lotId: string;
  lotName: string;
  isUnderWithdrawal: boolean;
  withdrawalEndsAt: Date | null;
  lastTreatmentDate: Date | null;
  withdrawalDays: number | null;
}

@Injectable()
export class SanteService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, lotId?: string) {
    return this.prisma.healthEvent.findMany({
      where: {
        exploitation: { tenantId },
        ...(lotId ? { lotId } : {}),
      },
      include: {
        lot: { select: { id: true, name: true, code: true, species: true } },
      },
      orderBy: { date: 'desc' },
      take: 200,
    });
  }

  async findOne(id: string, tenantId: string) {
    const event = await this.prisma.healthEvent.findFirst({
      where: { id, exploitation: { tenantId } },
      include: {
        lot: { select: { id: true, name: true, code: true, species: true } },
      },
    });
    if (!event) throw new NotFoundException('Evenement introuvable');
    return event;
  }

  async findByLot(lotId: string, tenantId: string) {
    const lot = await this.prisma.lot.findFirst({
      where: { id: lotId, exploitation: { tenantId } },
    });
    if (!lot) throw new NotFoundException('Lot introuvable');

    const events = await this.prisma.healthEvent.findMany({
      where: { lotId },
      orderBy: { date: 'desc' },
    });

    const withdrawals = await this.getWithdrawalStatusesForLots(
      [lotId],
      tenantId,
    );

    return { lot, events, withdrawal: withdrawals[0] || null };
  }

  async create(dto: CreateHealthEventDto, tenantId: string, userId: string) {
    const lot = await this.prisma.lot.findFirst({
      where: { id: dto.lotId, exploitation: { tenantId } },
    });
    if (!lot) throw new NotFoundException('Lot introuvable');

    if (lot.exploitationId !== dto.exploitationId) {
      throw new BadRequestException('Le lot n\'appartient pas a cette exploitation');
    }

    const date = new Date(dto.date);
    if (isNaN(date.getTime())) throw new BadRequestException('Date invalide');

    const nextDueDate = dto.nextDueDate ? new Date(dto.nextDueDate) : null;

    return this.prisma.healthEvent.create({
      data: {
        exploitationId: dto.exploitationId,
        lotId: dto.lotId,
        type: dto.type,
        date,
        productName: dto.productName,
        productBatch: dto.productBatch,
        dose: dto.dose,
        route: dto.route,
        responsibleName: dto.responsibleName,
        withdrawalDays: dto.withdrawalDays,
        nextDueDate,
        observations: dto.observations,
        notes: dto.notes,
        createdById: userId,
      },
      include: {
        lot: { select: { id: true, name: true, code: true, species: true } },
      },
    });
  }

  /**
   * Calcule les delais d'attente actifs pour une liste de lots.
   * Un lot est sous restriction si le dernier traitement avec withdrawalDays
   * a une date de fin > aujourd'hui.
   */
  async getWithdrawalStatusesForLots(
    lotIds: string[],
    tenantId: string,
  ): Promise<WithdrawalStatus[]> {
    if (lotIds.length === 0) return [];

    const lots = await this.prisma.lot.findMany({
      where: { id: { in: lotIds }, exploitation: { tenantId } },
      select: { id: true, name: true },
    });

    const now = new Date();
    const results: WithdrawalStatus[] = [];

    for (const lot of lots) {
      const lastTreatment = await this.prisma.healthEvent.findFirst({
        where: {
          lotId: lot.id,
          type: 'treatment',
          withdrawalDays: { not: null, gt: 0 },
        },
        orderBy: { date: 'desc' },
      });

      if (!lastTreatment || !lastTreatment.withdrawalDays) {
        results.push({
          lotId: lot.id,
          lotName: lot.name,
          isUnderWithdrawal: false,
          withdrawalEndsAt: null,
          lastTreatmentDate: null,
          withdrawalDays: null,
        });
        continue;
      }

      const endsAt = new Date(lastTreatment.date);
      endsAt.setDate(endsAt.getDate() + lastTreatment.withdrawalDays);
      const isUnder = endsAt > now;

      results.push({
        lotId: lot.id,
        lotName: lot.name,
        isUnderWithdrawal: isUnder,
        withdrawalEndsAt: endsAt,
        lastTreatmentDate: lastTreatment.date,
        withdrawalDays: lastTreatment.withdrawalDays,
      });
    }

    return results;
  }

  async getUpcomingEvents(tenantId: string, days: number = 30) {
    const now = new Date();
    const limit = new Date();
    limit.setDate(limit.getDate() + days);

    return this.prisma.healthEvent.findMany({
      where: {
        exploitation: { tenantId },
        nextDueDate: { gte: now, lte: limit },
      },
      include: {
        lot: { select: { id: true, name: true, code: true } },
      },
      orderBy: { nextDueDate: 'asc' },
    });
  }

  async getStats(tenantId: string) {
    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [recentEvents, upcoming, lots] = await Promise.all([
      this.prisma.healthEvent.count({
        where: { exploitation: { tenantId }, date: { gte: thirtyDaysAgo } },
      }),
      this.prisma.healthEvent.count({
        where: {
          exploitation: { tenantId },
          nextDueDate: { gte: now },
        },
      }),
      this.prisma.lot.findMany({
        where: { exploitation: { tenantId }, isActive: true },
        select: { id: true },
      }),
    ]);

    const withdrawals = await this.getWithdrawalStatusesForLots(
      lots.map((l) => l.id),
      tenantId,
    );
    const underWithdrawal = withdrawals.filter((w) => w.isUnderWithdrawal).length;

    return {
      recentEvents,
      upcoming,
      underWithdrawal,
      totalActiveLots: lots.length,
    };
  }
}