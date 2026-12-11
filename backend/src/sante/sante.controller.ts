import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SanteService } from './sante.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateHealthEventDto } from './dto/create-health-event.dto';

@Controller('sante')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SanteController {
  constructor(private service: SanteService) {}

  @Get('events')
  async findAll(
    @CurrentUser('tenantId') tenantId: string,
    @Query('lotId') lotId?: string,
  ) {
    return this.service.findAll(tenantId, lotId);
  }

  @Get('events/:id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.findOne(id, tenantId);
  }

  @Get('lots/:lotId')
  async findByLot(
    @Param('lotId') lotId: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.findByLot(lotId, tenantId);
  }

  @Get('upcoming')
  async getUpcoming(
    @CurrentUser('tenantId') tenantId: string,
    @Query('days') days?: string,
  ) {
    return this.service.getUpcomingEvents(tenantId, days ? parseInt(days) : 30);
  }

  @Get('stats')
  async getStats(@CurrentUser('tenantId') tenantId: string) {
    return this.service.getStats(tenantId);
  }

  @Post('events')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'veterinarian', 'employee')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateHealthEventDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.create(dto, tenantId, userId);
  }
}