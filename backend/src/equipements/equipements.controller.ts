import {
  Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { EquipementsService } from './equipements.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateEquipmentDto } from './dto/create-equipment.dto';
import { UpdateEquipmentDto } from './dto/update-equipment.dto';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';

@Controller('equipements')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EquipementsController {
  constructor(private service: EquipementsService) {}

  @Get()
  async findAll(@CurrentUser('tenantId') tenantId: string) {
    return this.service.findAll(tenantId);
  }

  @Get('stats')
  async getStats(@CurrentUser('tenantId') tenantId: string) {
    return this.service.getStats(tenantId);
  }

  @Get('upcoming')
  async getUpcoming(
    @CurrentUser('tenantId') tenantId: string,
    @Query('days') days?: string,
  ) {
    return this.service.getUpcomingMaintenances(tenantId, days ? parseInt(days) : 30);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.findOne(id, tenantId);
  }

  @Post()
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateEquipmentDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.create(dto, tenantId);
  }

  @Patch(':id')
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateEquipmentDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.update(id, dto, tenantId);
  }

  @Post('maintenances')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'employee')
  @HttpCode(HttpStatus.CREATED)
  async createMaintenance(
    @Body() dto: CreateMaintenanceDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.createMaintenance(dto, tenantId);
  }
}