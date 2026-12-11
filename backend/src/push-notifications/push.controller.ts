import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Post, Query, UseGuards,
} from '@nestjs/common';
import { PushService } from './push.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { SubscribeDto } from './dto/subscribe.dto';

@Controller('push')
@UseGuards(JwtAuthGuard)
export class PushController {
  constructor(private service: PushService) {}

  @Get('public-key')
  getPublicKey() {
    return { publicKey: this.service.getPublicKey() };
  }

  @Post('subscribe')
  @HttpCode(HttpStatus.CREATED)
  async subscribe(
    @Body() dto: SubscribeDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.subscribe(userId, dto);
  }

  @Delete('unsubscribe')
  async unsubscribe(
    @Query('endpoint') endpoint: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.unsubscribe(endpoint, userId);
  }

  @Get('subscriptions')
  async listSubscriptions(@CurrentUser('id') userId: string) {
    return this.service.listSubscriptions(userId);
  }

  @Post('test')
  @HttpCode(HttpStatus.OK)
  async testPush(@CurrentUser('id') userId: string) {
    return this.service.sendPushToUser(userId, {
      title: 'Test de notification',
      message: 'Ceci est un test envoye depuis le serveur. Verifiez le son et la vibration.',
      priority: 'danger',
      link: '/dashboard/notifications',
      tag: 'test-' + Date.now(),
    });
  }
}