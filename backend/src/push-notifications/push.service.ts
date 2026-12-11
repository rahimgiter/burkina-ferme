import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as webpush from 'web-push';
import { PrismaService } from '../prisma/prisma.service';
import { SubscribeDto } from './dto/subscribe.dto';

interface PushPayload {
  title: string;
  message: string;
  priority: 'info' | 'warning' | 'danger';
  link?: string | null;
  tag?: string;
}

@Injectable()
export class PushService implements OnModuleInit {
  private readonly logger = new Logger(PushService.name);
  private vapidPublicKey = '';
  private isConfigured = false;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  onModuleInit() {
    const publicKey = this.config.get<string>('VAPID_PUBLIC_KEY');
    const privateKey = this.config.get<string>('VAPID_PRIVATE_KEY');
    const subject = this.config.get<string>('VAPID_SUBJECT') || 'mailto:contact@burkinaferme.bf';

    if (publicKey && privateKey) {
      this.vapidPublicKey = publicKey;
      webpush.setVapidDetails(subject, publicKey, privateKey);
      this.isConfigured = true;
      this.logger.log('VAPID configure - Push serveur actif');
    } else {
      this.logger.warn('VAPID non configure - Push serveur desactive');
    }
  }

  getPublicKey(): string {
    return this.vapidPublicKey;
  }

  async subscribe(userId: string, dto: SubscribeDto) {
    if (!this.isConfigured) {
      throw new Error('Push non configure cote serveur');
    }

    return this.prisma.pushSubscription.upsert({
      where: { endpoint: dto.endpoint },
      create: {
        userId,
        endpoint: dto.endpoint,
        p256dh: dto.keys.p256dh,
        auth: dto.keys.auth,
        userAgent: dto.userAgent,
      },
      update: {
        userId,
        p256dh: dto.keys.p256dh,
        auth: dto.keys.auth,
        userAgent: dto.userAgent,
        lastUsedAt: new Date(),
      },
    });
  }

  async unsubscribe(endpoint: string, userId: string) {
    return this.prisma.pushSubscription.deleteMany({
      where: { endpoint, userId },
    });
  }

  async listSubscriptions(userId: string) {
    return this.prisma.pushSubscription.findMany({
      where: { userId },
      select: { id: true, userAgent: true, createdAt: true, lastUsedAt: true },
    });
  }

  /**
   * Envoie une notification push a tous les appareils d'un utilisateur (ou d'un tenant).
   */
  async sendPushToUser(userId: string, payload: PushPayload) {
    if (!this.isConfigured) return { sent: 0, failed: 0 };

    const subs = await this.prisma.pushSubscription.findMany({
      where: { userId },
    });
    return this.sendToSubs(subs, payload);
  }

  async sendPushToTenant(tenantId: string, payload: PushPayload) {
    if (!this.isConfigured) return { sent: 0, failed: 0 };

    const subs = await this.prisma.pushSubscription.findMany({
      where: { user: { tenantId } },
    });
    return this.sendToSubs(subs, payload);
  }

  private async sendToSubs(
    subs: { endpoint: string; p256dh: string; auth: string }[],
    payload: PushPayload,
  ): Promise<{ sent: number; failed: number }> {
    let sent = 0;
    let failed = 0;

    const pushPayload = JSON.stringify({
      title: payload.title,
      message: payload.message,
      priority: payload.priority,
      link: payload.link,
      tag: payload.tag,
    });

    for (const sub of subs) {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          pushPayload,
          {
            TTL: 24 * 60 * 60, // 24h
            urgency: payload.priority === 'danger' ? 'high' : 'normal',
          },
        );
        sent++;
      } catch (err: any) {
        failed++;
        // 404 ou 410 = subscription expiree, supprimer
        if (err?.statusCode === 404 || err?.statusCode === 410) {
          await this.prisma.pushSubscription.deleteMany({
            where: { endpoint: sub.endpoint },
          });
          this.logger.log(`Subscription expiree supprimee : ${sub.endpoint.substring(0, 50)}...`);
        } else {
          this.logger.warn(`Push error : ${err?.message || 'unknown'}`);
        }
      }
    }

    return { sent, failed };
  }
}