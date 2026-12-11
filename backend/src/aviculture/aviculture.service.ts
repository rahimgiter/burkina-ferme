import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertCollectionDto } from './dto/upsert-collection.dto';

@Injectable()
export class AvicultureService {
  constructor(private prisma: PrismaService) {}

  /**
   * Lots avicoles du tenant (volaille uniquement).
   */
  async findPoultryLots(tenantId: string) {
    return this.prisma.lot.findMany({
      where: {
        exploitation: { tenantId },
        species: { in: ['poule_pondeuse', 'poulet_chair', 'pintade', 'canard', 'dinde'] },
      },
      include: {
        site: { select: { id: true, name: true, type: true } },
      },
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
    });
  }

  /**
   * Liste des collectes filtrees par lot et/ou periode.
   */
  async findCollections(
    tenantId: string,
    options: { lotId?: string; from?: string; to?: string; limit?: number },
  ) {
    const where: any = {
      lot: { exploitation: { tenantId } },
    };

    if (options.lotId) where.lotId = options.lotId;
    if (options.from || options.to) {
      where.date = {};
      if (options.from) where.date.gte = new Date(options.from);
      if (options.to) where.date.lte = new Date(options.to);
    }

    return this.prisma.eggCollection.findMany({
      where,
      include: {
        lot: { select: { id: true, name: true, code: true } },
      },
      orderBy: { date: 'desc' },
      take: options.limit || 50,
    });
  }

  /**
   * Cree ou met a jour une collecte (unique par lot + date).
   */
  async upsertCollection(dto: UpsertCollectionDto, tenantId: string, userId: string) {
    // Verifier le lot
    const lot = await this.prisma.lot.findFirst({
      where: { id: dto.lotId, exploitation: { tenantId } },
    });
    if (!lot) throw new NotFoundException('Lot introuvable');

    // Verifier la date
    const date = new Date(dto.date);
    if (isNaN(date.getTime())) {
      throw new BadRequestException('Date invalide');
    }
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (date > today) {
      throw new BadRequestException('Impossible de saisir une date future');
    }

    // Verifier que les categories ne depassent pas le total
    const categorized =
      (dto.broken || 0) +
      (dto.dirty || 0) +
      (dto.cracked || 0) +
      (dto.forIncubation || 0) +
      (dto.sold || 0);

    if (categorized > dto.totalCollected) {
      throw new BadRequestException(
        `Le total des catégories (${categorized}) dépasse le nombre d'œufs collectés (${dto.totalCollected})`,
      );
    }

    // Normalize date to start of day (UTC)
    const normalizedDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));

    return this.prisma.eggCollection.upsert({
      where: {
        lotId_date: {
          lotId: dto.lotId,
          date: normalizedDate,
        },
      },
      create: {
        lotId: dto.lotId,
        date: normalizedDate,
        totalCollected: dto.totalCollected,
        broken: dto.broken || 0,
        dirty: dto.dirty || 0,
        cracked: dto.cracked || 0,
        forIncubation: dto.forIncubation || 0,
        sold: dto.sold || 0,
        notes: dto.notes,
        createdById: userId,
      },
      update: {
        totalCollected: dto.totalCollected,
        broken: dto.broken || 0,
        dirty: dto.dirty || 0,
        cracked: dto.cracked || 0,
        forIncubation: dto.forIncubation || 0,
        sold: dto.sold || 0,
        notes: dto.notes,
      },
    });
  }

  async deleteCollection(id: string, tenantId: string) {
    const collection = await this.prisma.eggCollection.findFirst({
      where: { id, lot: { exploitation: { tenantId } } },
    });
    if (!collection) throw new NotFoundException('Collecte introuvable');

    return this.prisma.eggCollection.delete({ where: { id } });
  }

  /**
   * Statistiques de production sur N jours.
   * Calcule le taux de ponte selon l'annexe A :
   * Sigma oeufs / Sigma effectifs-jours * 100
   */
  async getStats(tenantId: string, lotId: string | undefined, days: number) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    since.setUTCHours(0, 0, 0, 0);

    const where: any = {
      lot: { exploitation: { tenantId } },
      date: { gte: since },
    };
    if (lotId) where.lotId = lotId;

    const collections = await this.prisma.eggCollection.findMany({
      where,
      include: { lot: true },
      orderBy: { date: 'asc' },
    });

    if (collections.length === 0) {
      return {
        days,
        totalEggs: 0,
        avgPerDay: 0,
        layingRate: 0,
        commercializable: 0,
        series: [],
      };
    }

    // Construire la serie par jour, agregant tous les lots si pas de filtre
    const byDate = new Map<string, { total: number; count: number }>();
    let totalEggs = 0;
    let commercializable = 0;

    for (const c of collections) {
      const key = c.date.toISOString().slice(0, 10);
      const entry = byDate.get(key) || { total: 0, count: 0 };
      entry.total += c.totalCollected;
      entry.count += 1;
      byDate.set(key, entry);
      totalEggs += c.totalCollected;
      commercializable += c.totalCollected - c.broken - c.cracked - c.dirty;
    }

    // Calcul du taux de ponte : pour chaque collecte, effectif du lot au moment de la collecte
    // Approche simplifiee : on utilise le currentCount actuel du lot concerne
    let effectifJours = 0;
    for (const c of collections) {
      effectifJours += c.lot.currentCount;
    }
    const layingRate = effectifJours > 0 ? (totalEggs / effectifJours) * 100 : 0;

    // Construire la serie pour le graphique (les N derniers jours)
    const series: { date: string; eggs: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      series.push({
        date: key,
        eggs: byDate.get(key)?.total || 0,
      });
    }

    return {
      days,
      totalEggs,
      avgPerDay: Math.round(totalEggs / days),
      layingRate: Math.round(layingRate * 10) / 10,
      commercializable,
      series,
    };
  }
}