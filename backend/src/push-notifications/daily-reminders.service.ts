import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PushService } from './push.service';

@Injectable()
export class DailyRemindersService {
  private readonly logger = new Logger(DailyRemindersService.name);

  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
    private push: PushService,
  ) {}

  /**
   * Rappel quotidien a 18h00 (Africa/Ouagadougou = UTC+0) :
   * - Si aucune collecte de ponte saisie aujourd'hui pour un lot de poules pondeuses
   * - Si des taches importantes sont non terminees pour demain
   * - Scan general des alertes metier
   */
  @Cron('0 18 * * *', { timeZone: 'Africa/Ouagadougou' })
  async dailyReminder() {
    this.logger.log('Rappel quotidien 18h - debut');

    const exploitations = await this.prisma.exploitation.findMany({
      select: { id: true, tenantId: true, name: true },
    });

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const todayEnd = new Date(today);
    todayEnd.setUTCHours(23, 59, 59, 999);

    for (const expl of exploitations) {
      try {
        // 1. Scan general des alertes
        await this.notifications.scanAndCreate(expl.tenantId);

        // 2. Rappel ponte non saisie
        const poultryLots = await this.prisma.lot.findMany({
          where: {
            exploitationId: expl.id,
            species: 'poule_pondeuse',
            isActive: true,
          },
          select: { id: true, name: true },
        });

        for (const lot of poultryLots) {
          const collection = await this.prisma.eggCollection.findFirst({
            where: {
              lotId: lot.id,
              date: { gte: today, lte: todayEnd },
            },
          });

          if (!collection) {
            // Pas de collecte aujourd'hui → creer une notif et push
            const dedupKey = `egg_reminder:${lot.id}:${today.toISOString().slice(0, 10)}`;

            try {
              await this.prisma.notification.create({
                data: {
                  exploitationId: expl.id,
                  type: 'egg_reminder',
                  priority: 'warning',
                  title: 'Ponte non saisie',
                  message: `${lot.name} : n'oubliez pas de saisir la collecte du jour`,
                  link: '/dashboard/aviculture/ponte',
                  entityType: 'lot',
                  entityId: lot.id,
                  dedupKey,
                },
              });

              // Push serveur vers tous les users du tenant
              await this.push.sendPushToTenant(expl.tenantId, {
                title: 'Ponte non saisie',
                message: `${lot.name} : saisissez la collecte du jour`,
                priority: 'warning',
                link: '/dashboard/aviculture/ponte',
                tag: dedupKey,
              });
            } catch (err: any) {
              if (err?.code !== 'P2002') {
                this.logger.warn(`Erreur rappel ponte ${lot.name}: ${err?.message}`);
              }
            }
          }
        }

        // 3. Rappel taches pour demain
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowEnd = new Date(tomorrow);
        tomorrowEnd.setUTCHours(23, 59, 59, 999);

        const tasksTomorrow = await this.prisma.task.count({
          where: {
            exploitationId: expl.id,
            status: { not: 'done' },
            dueDate: { gte: tomorrow, lte: tomorrowEnd },
          },
        });

        if (tasksTomorrow > 0) {
          const dedupKey = `tasks_reminder:${expl.id}:${today.toISOString().slice(0, 10)}`;
          try {
            await this.prisma.notification.create({
              data: {
                exploitationId: expl.id,
                type: 'tasks_reminder',
                priority: 'info',
                title: 'Taches prevues demain',
                message: `${tasksTomorrow} tache(s) a faire demain`,
                link: '/dashboard/personnel',
                dedupKey,
              },
            });
          } catch (err: any) {
            if (err?.code !== 'P2002') {
              this.logger.warn(`Erreur rappel taches: ${err?.message}`);
            }
          }
        }
      } catch (err: any) {
        this.logger.error(`Erreur rappel quotidien ${expl.name}: ${err?.message}`);
      }
    }

    this.logger.log('Rappel quotidien 18h - termine');
  }
}