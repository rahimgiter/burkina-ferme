import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NOTIFICATION_TYPES } from './notifications.constants';
import { PushService } from '../push-notifications/push.service';

interface CreateNotifInput {
  exploitationId: string;
  type: string;
  priority: 'info' | 'warning' | 'danger';
  title: string;
  message: string;
  link?: string;
  entityType?: string;
  entityId?: string;
  dedupKey: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    private prisma: PrismaService,
    private push: PushService,
  ) {}

  async findAll(tenantId: string, onlyUnread: boolean = false) {
    return this.prisma.notification.findMany({
      where: {
        exploitation: { tenantId },
        ...(onlyUnread ? { isRead: false } : {}),
      },
      orderBy: [{ isRead: 'asc' }, { priority: 'desc' }, { createdAt: 'desc' }],
      take: 200,
    });
  }

  async getUnreadCount(tenantId: string) {
    const count = await this.prisma.notification.count({
      where: { exploitation: { tenantId }, isRead: false },
    });
    return { count };
  }

  async markAsRead(id: string, tenantId: string) {
    const notif = await this.prisma.notification.findFirst({
      where: { id, exploitation: { tenantId } },
    });
    if (!notif) throw new NotFoundException('Notification introuvable');

    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(tenantId: string) {
    const result = await this.prisma.notification.updateMany({
      where: { exploitation: { tenantId }, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return { updated: result.count };
  }

  async deleteRead(tenantId: string) {
    const result = await this.prisma.notification.deleteMany({
      where: { exploitation: { tenantId }, isRead: true },
    });
    return { deleted: result.count };
  }

  /**
   * Scan des conditions metier et creation automatique des notifications.
   * Envoie aussi un push serveur pour chaque nouvelle notification.
   */
  async scanAndCreate(tenantId: string) {
    const exploitations = await this.prisma.exploitation.findMany({
      where: { tenantId },
      select: { id: true },
    });

    let created = 0;
    const today = new Date().toISOString().slice(0, 10);

    for (const expl of exploitations) {
      const notifications = await this.collectNotifications(expl.id, today);

      for (const notif of notifications) {
        try {
          await this.prisma.notification.create({ data: notif });
          created++;

          // Envoyer push serveur (silencieux si erreur)
          try {
            await this.push.sendPushToTenant(tenantId, {
              title: notif.title,
              message: notif.message,
              priority: notif.priority,
              link: notif.link,
              tag: notif.dedupKey,
            });
          } catch (pushErr: any) {
            console.warn('[Push] Erreur envoi:', pushErr?.message);
          }
        } catch (err: any) {
          // P2002 = contrainte d'unicite (deja existant) -> ignore
          if (err?.code !== 'P2002') {
            console.error('Erreur creation notification:', err);
          }
        }
      }
    }

    return { created, scanned: exploitations.length };
  }

  private async collectNotifications(
    exploitationId: string,
    today: string,
  ): Promise<CreateNotifInput[]> {
    const notifications: CreateNotifInput[] = [];
    const now = new Date();

    // ==================== 1. STOCK BAS ====================
    const items = await this.prisma.item.findMany({
      where: { exploitationId, isActive: true, minStock: { gt: 0 } },
      include: { movements: { select: { type: true, quantity: true } } },
    });

    for (const item of items) {
      const stock = item.movements.reduce((sum, m) => {
        if (m.type === 'entry') return sum + m.quantity;
        if (m.type === 'exit') return sum - m.quantity;
        return sum + m.quantity;
      }, 0);

      if (stock <= item.minStock) {
        notifications.push({
          exploitationId,
          type: NOTIFICATION_TYPES.LOW_STOCK,
          priority: stock <= 0 ? 'danger' : 'warning',
          title: 'Stock bas',
          message: `${item.name} : ${stock} ${item.unit} restant(s) (seuil : ${item.minStock})`,
          link: `/dashboard/stocks/${item.id}`,
          entityType: 'item',
          entityId: item.id,
          dedupKey: `low_stock:${item.id}:${today}`,
        });
      }
    }

    // ==================== 2. VACCINATIONS ====================
    const vaccinationsDue = await this.prisma.healthEvent.findMany({
      where: {
        exploitationId,
        nextDueDate: {
          not: null,
          lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        },
      },
      include: { lot: { select: { id: true, name: true } } },
    });

    for (const v of vaccinationsDue) {
      if (!v.nextDueDate) continue;
      const daysUntil = Math.ceil(
        (v.nextDueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );
      const isOverdue = daysUntil < 0;

      notifications.push({
        exploitationId,
        type: isOverdue
          ? NOTIFICATION_TYPES.VACCINATION_OVERDUE
          : NOTIFICATION_TYPES.VACCINATION_DUE,
        priority: isOverdue ? 'danger' : 'warning',
        title: isOverdue ? 'Vaccination en retard' : 'Vaccination a venir',
        message: `${v.lot.name}${v.productName ? ` - ${v.productName}` : ''} : ${
          isOverdue ? `${Math.abs(daysUntil)}j de retard` : `dans ${daysUntil}j`
        }`,
        link: `/dashboard/sante/lots/${v.lot.id}`,
        entityType: 'health_event',
        entityId: v.id,
        dedupKey: `vaccination:${v.id}:${today}`,
      });
    }

    // ==================== 3. ECLOSIONS ====================
    const hatchingsDue = await this.prisma.incubationCycle.findMany({
      where: {
        exploitationId,
        status: 'incubating',
        expectedHatchDate: {
          lte: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        },
      },
    });

    for (const c of hatchingsDue) {
      const daysUntil = Math.ceil(
        (c.expectedHatchDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );

      notifications.push({
        exploitationId,
        type: NOTIFICATION_TYPES.HATCHING_DUE,
        priority: daysUntil <= 0 ? 'warning' : 'info',
        title: 'Eclosion imminente',
        message: `Cycle ${c.code} : ${c.eggCount} oeufs, eclosion ${
          daysUntil <= 0 ? "aujourd'hui" : `dans ${daysUntil}j`
        }`,
        link: `/dashboard/incubation/${c.id}`,
        entityType: 'incubation_cycle',
        entityId: c.id,
        dedupKey: `hatching:${c.id}:${today}`,
      });
    }

    // ==================== 4. MAINTENANCES ====================
    const maintenancesDue = await this.prisma.maintenance.findMany({
      where: {
        equipment: { exploitationId },
        nextDueDate: {
          not: null,
          lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        },
      },
      include: { equipment: { select: { id: true, name: true } } },
    });

    for (const m of maintenancesDue) {
      if (!m.nextDueDate) continue;
      const daysUntil = Math.ceil(
        (m.nextDueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );
      const isOverdue = daysUntil < 0;

      notifications.push({
        exploitationId,
        type: isOverdue
          ? NOTIFICATION_TYPES.MAINTENANCE_OVERDUE
          : NOTIFICATION_TYPES.MAINTENANCE_DUE,
        priority: isOverdue ? 'warning' : 'info',
        title: isOverdue ? 'Maintenance en retard' : 'Maintenance a venir',
        message: `${m.equipment.name} : ${
          isOverdue ? `${Math.abs(daysUntil)}j de retard` : `dans ${daysUntil}j`
        }`,
        link: `/dashboard/equipements`,
        entityType: 'maintenance',
        entityId: m.id,
        dedupKey: `maintenance:${m.id}:${today}`,
      });
    }

    // ==================== 5. FACTURES IMPAYEES ====================
    const overdueInvoices = await this.prisma.sale.findMany({
      where: {
        exploitationId,
        status: { in: ['pending', 'partial'] },
        dueDate: { not: null, lt: now },
      },
      include: { client: { select: { name: true } } },
    });

    for (const s of overdueInvoices) {
      const daysOverdue = Math.ceil(
        (now.getTime() - s.dueDate!.getTime()) / (1000 * 60 * 60 * 24),
      );
      const remaining = s.total - s.paidAmount;

      notifications.push({
        exploitationId,
        type: NOTIFICATION_TYPES.OVERDUE_INVOICE,
        priority: 'danger',
        title: 'Facture impayee',
        message: `${s.number}${s.client ? ` - ${s.client.name}` : ''} : ${remaining} FCFA (${daysOverdue}j de retard)`,
        link: `/dashboard/ventes/${s.id}`,
        entityType: 'sale',
        entityId: s.id,
        dedupKey: `invoice_overdue:${s.id}:${today}`,
      });
    }

    // ==================== 6. DELAIS D'ATTENTE ACTIFS ====================
    const lots = await this.prisma.lot.findMany({
      where: { exploitationId, isActive: true },
      select: { id: true, name: true },
    });

    for (const lot of lots) {
      const lastTreatment = await this.prisma.healthEvent.findFirst({
        where: {
          lotId: lot.id,
          type: 'treatment',
          withdrawalDays: { not: null, gt: 0 },
        },
        orderBy: { date: 'desc' },
      });

      if (lastTreatment && lastTreatment.withdrawalDays) {
        const endsAt = new Date(lastTreatment.date);
        endsAt.setDate(endsAt.getDate() + lastTreatment.withdrawalDays);

        if (endsAt > now) {
          const daysLeft = Math.ceil(
            (endsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
          );

          notifications.push({
            exploitationId,
            type: NOTIFICATION_TYPES.WITHDRAWAL_ACTIVE,
            priority: 'warning',
            title: "Delai d'attente en cours",
            message: `${lot.name} : vente interdite encore ${daysLeft}j`,
            link: `/dashboard/sante/lots/${lot.id}`,
            entityType: 'lot',
            entityId: lot.id,
            dedupKey: `withdrawal:${lot.id}:${today}`,
          });
        }
      }
    }

    // ==================== 7. TACHES EN RETARD ====================
    const overdueTasks = await this.prisma.task.findMany({
      where: {
        exploitationId,
        status: { not: 'done' },
        dueDate: { not: null, lt: now },
      },
      include: {
        assignee: { select: { firstName: true, lastName: true } },
      },
    });

    for (const t of overdueTasks) {
      notifications.push({
        exploitationId,
        type: NOTIFICATION_TYPES.TASK_OVERDUE,
        priority: 'info',
        title: 'Tache en retard',
        message: `${t.title}${t.assignee ? ` (${t.assignee.firstName})` : ''}`,
        link: '/dashboard/personnel',
        entityType: 'task',
        entityId: t.id,
        dedupKey: `task_overdue:${t.id}:${today}`,
      });
    }

    return notifications;
  }
}