import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AvicultureService } from './aviculture.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UpsertCollectionDto } from './dto/upsert-collection.dto';

@Controller('aviculture')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AvicultureController {
  constructor(private service: AvicultureService) {}

  @Get('lots')
  async findPoultryLots(@CurrentUser('tenantId') tenantId: string) {
    return this.service.findPoultryLots(tenantId);
  }

  @Get('collections')
  async findCollections(
    @CurrentUser('tenantId') tenantId: string,
    @Query('lotId') lotId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findCollections(tenantId, {
      lotId,
      from,
      to,
      limit: limit ? parseInt(limit) : undefined,
    });
  }

  @Post('collections')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'employee')
  @HttpCode(HttpStatus.CREATED)
  async upsertCollection(
    @Body() dto: UpsertCollectionDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.upsertCollection(dto, tenantId, userId);
  }

  @Delete('collections/:id')
  @Roles('owner', 'admin', 'super_admin')
  async deleteCollection(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.deleteCollection(id, tenantId);
  }

  @Get('stats')
  async getStats(
    @CurrentUser('tenantId') tenantId: string,
    @Query('lotId') lotId?: string,
    @Query('days') days?: string,
  ) {
    return this.service.getStats(tenantId, lotId, days ? parseInt(days) : 7);
  }
}