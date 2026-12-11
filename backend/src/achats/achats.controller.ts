import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, UseGuards } from '@nestjs/common';
import { AchatsService } from './achats.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceivePurchaseDto } from './dto/receive-purchase.dto';

@Controller('achats')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AchatsController {
  constructor(private service: AchatsService) {}

  @Get()
  async findAll(
    @CurrentUser('tenantId') tenantId: string,
    @Query('status') status?: string,
  ) {
    return this.service.findAll(tenantId, status);
  }

  @Get('stats')
  async getStats(@CurrentUser('tenantId') tenantId: string) {
    return this.service.getStats(tenantId);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.findOne(id, tenantId);
  }

  @Post()
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'warehouse_keeper')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreatePurchaseOrderDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.create(dto, tenantId);
  }

  @Post(':id/send')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'warehouse_keeper')
  @HttpCode(HttpStatus.OK)
  async send(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.send(id, tenantId);
  }

  @Post(':id/receive')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'warehouse_keeper', 'employee')
  @HttpCode(HttpStatus.OK)
  async receive(
    @Param('id') id: string,
    @Body() dto: ReceivePurchaseDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.receive(id, dto, tenantId, userId);
  }

  @Post(':id/cancel')
  @Roles('owner', 'admin', 'super_admin')
  @HttpCode(HttpStatus.OK)
  async cancel(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.cancel(id, tenantId);
  }
}