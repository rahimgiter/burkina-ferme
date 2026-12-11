import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private service: NotificationsService) {}

  @Get()
  async findAll(
    @CurrentUser('tenantId') tenantId: string,
    @Query('unread') unread?: string,
  ) {
    return this.service.findAll(tenantId, unread === 'true');
  }

  @Get('unread-count')
  async getUnreadCount(@CurrentUser('tenantId') tenantId: string) {
    return this.service.getUnreadCount(tenantId);
  }

  @Patch(':id/read')
  async markAsRead(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.markAsRead(id, tenantId);
  }

  @Patch('read-all')
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(@CurrentUser('tenantId') tenantId: string) {
    return this.service.markAllAsRead(tenantId);
  }

  @Delete('read')
  async deleteRead(@CurrentUser('tenantId') tenantId: string) {
    return this.service.deleteRead(tenantId);
  }

  @Post('scan')
  @HttpCode(HttpStatus.OK)
  async scan(@CurrentUser('tenantId') tenantId: string) {
    return this.service.scanAndCreate(tenantId);
  }
}