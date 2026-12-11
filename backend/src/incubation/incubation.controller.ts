import {
  Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { IncubationService } from './incubation.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateIncubatorDto } from './dto/create-incubator.dto';
import { UpdateIncubatorDto } from './dto/update-incubator.dto';
import { CreateCycleDto } from './dto/create-cycle.dto';
import { RecordMirageDto } from './dto/record-mirage.dto';
import { RecordHatchDto } from './dto/record-hatch.dto';

@Controller('incubation')
@UseGuards(JwtAuthGuard, RolesGuard)
export class IncubationController {
  constructor(private service: IncubationService) {}

  @Get('incubators')
  async findIncubators(@CurrentUser('tenantId') tenantId: string) {
    return this.service.findIncubators(tenantId);
  }

  @Post('incubators')
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  @HttpCode(HttpStatus.CREATED)
  async createIncubator(
    @Body() dto: CreateIncubatorDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.createIncubator(dto, tenantId);
  }

  @Patch('incubators/:id')
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  async updateIncubator(
    @Param('id') id: string,
    @Body() dto: UpdateIncubatorDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.updateIncubator(id, dto, tenantId);
  }

  @Get('cycles')
  async findCycles(
    @CurrentUser('tenantId') tenantId: string,
    @Query('status') status?: string,
  ) {
    return this.service.findCycles(tenantId, status);
  }

  @Get('cycles/:id')
  async findOneCycle(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.findOneCycle(id, tenantId);
  }

  @Post('cycles')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'employee')
  @HttpCode(HttpStatus.CREATED)
  async createCycle(
    @Body() dto: CreateCycleDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.createCycle(dto, tenantId, userId);
  }

  @Post('cycles/:id/mirage')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'employee')
  @HttpCode(HttpStatus.OK)
  async recordMirage(
    @Param('id') id: string,
    @Body() dto: RecordMirageDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.recordMirage(id, dto, tenantId);
  }

  @Post('cycles/:id/hatch')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'employee')
  @HttpCode(HttpStatus.OK)
  async recordHatch(
    @Param('id') id: string,
    @Body() dto: RecordHatchDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.recordHatch(id, dto, tenantId, userId);
  }

  @Get('stats')
  async getStats(@CurrentUser('tenantId') tenantId: string) {
    return this.service.getStats(tenantId);
  }
}