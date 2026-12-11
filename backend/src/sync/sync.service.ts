import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SyncOperationDto } from './dto/sync-batch.dto';

export interface SyncResult {
  localId: string;
  status: 'success' | 'duplicate' | 'error';
  serverId?: string;
  error?: string;
}

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Traite un lot d'operations envoyees depuis le client (offline-first).
   * Chaque operation est idempotente grace a localId.
   */
  async batch(
    tenantId: string,
    userId: string,
    operations: SyncOperationDto[],
  ): Promise<{ results: SyncResult[] }> {
    if (operations.length > 100) {
      throw new BadRequestException('Trop d operations (max 100 par batch)');
    }

    const results: SyncResult[] = [];

    for (const op of operations) {
      try {
        const result = await this.processOne(tenantId, userId, op);
        results.push(result);
      } catch (err: any) {
        this.logger.warn(`Erreur sync ${op.type} (${op.id}): ${err?.message}`);
        results.push({
          localId: op.id,
          status: 'error',
          error: err?.message || 'Erreur inconnue',
        });
      }
    }

    return { results };
  }

  private async processOne(
    tenantId: string,
    userId: string,
    op: SyncOperationDto,
  ): Promise<SyncResult> {
    switch (op.type) {
      case 'egg_collection':
        return this.syncEggCollection(tenantId, op);
      case 'animal_movement':
        return this.syncAnimalMovement(tenantId, op);
      default:
        throw new BadRequestException(`Type ${op.type} non supporte`);
    }
  }

  private async syncEggCollection(
    tenantId: string,
    op: SyncOperationDto,
  ): Promise<SyncResult> {
    // Verifier si deja sync (par localId)
    const existing = await this.prisma.eggCollection.findUnique({
      where: { localId: op.id },
    });
    if (existing) {
      return { localId: op.id, status: 'duplicate', serverId: existing.id };
    }

    const lot = await this.prisma.lot.findFirst({
      where: {
        id: op.data.lotId,
        exploitation: { tenantId },
      },
    });
    if (!lot) throw new BadRequestException('Lot introuvable');

    const date = new Date(op.data.date);
    const normalizedDate = new Date(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
    );

    // Verifier si une collecte existe deja pour ce lot ce jour-la
    const existingForDay = await this.prisma.eggCollection.findUnique({
      where: {
        lotId_date: { lotId: op.data.lotId, date: normalizedDate },
      },
    });

    if (existingForDay) {
      // Mettre a jour avec le localId
      const updated = await this.prisma.eggCollection.update({
        where: { id: existingForDay.id },
        data: {
          totalCollected: op.data.totalCollected,
          broken: op.data.broken || 0,
          dirty: op.data.dirty || 0,
          cracked: op.data.cracked || 0,
          forIncubation: op.data.forIncubation || 0,
          sold: op.data.sold || 0,
          notes: op.data.notes,
          localId: op.id,
        },
      });
      return { localId: op.id, status: 'duplicate', serverId: updated.id };
    }

    const created = await this.prisma.eggCollection.create({
      data: {
        lotId: op.data.lotId,
        date: normalizedDate,
        totalCollected: op.data.totalCollected,
        broken: op.data.broken || 0,
        dirty: op.data.dirty || 0,
        cracked: op.data.cracked || 0,
        forIncubation: op.data.forIncubation || 0,
        sold: op.data.sold || 0,
        notes: op.data.notes,
        localId: op.id,
      },
    });

    return { localId: op.id, status: 'success', serverId: created.id };
  }

  private async syncAnimalMovement(
    tenantId: string,
    op: SyncOperationDto,
  ): Promise<SyncResult> {
    const existing = await this.prisma.animalMovement.findUnique({
      where: { localId: op.id },
    });
    if (existing) {
      return { localId: op.id, status: 'duplicate', serverId: existing.id };
    }

    const lot = await this.prisma.lot.findFirst({
      where: {
        id: op.data.lotId,
        exploitation: { tenantId },
      },
    });
    if (!lot) throw new BadRequestException('Lot introuvable');

    const date = new Date(op.data.date || new Date());

    const created = await this.prisma.$transaction(async (tx) => {
      const movement = await tx.animalMovement.create({
        data: {
          lotId: op.data.lotId,
          type: op.data.type,
          quantity: op.data.quantity,
          date,
          reason: op.data.reason,
          localId: op.id,
        },
      });

      // Mettre a jour le compteur si c'est une mortalite
      if (op.data.type === 'death') {
        await tx.lot.update({
          where: { id: op.data.lotId },
          data: {
            currentCount: { increment: op.data.quantity },
          },
        });
      }

      return movement;
    });

    return { localId: op.id, status: 'success', serverId: created.id };
  }
}