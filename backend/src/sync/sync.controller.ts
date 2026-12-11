import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { SyncService } from './sync.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { SyncBatchDto } from './dto/sync-batch.dto';

@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  constructor(private service: SyncService) {}

  @Post('batch')
  @HttpCode(HttpStatus.OK)
  async batch(
    @Body() dto: SyncBatchDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.batch(tenantId, userId, dto.operations);
  }
}