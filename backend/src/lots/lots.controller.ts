import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { LotsService } from './lots.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateLotDto } from './dto/create-lot.dto';
import { UpdateLotDto } from './dto/update-lot.dto';
import { DeclareMortalityDto } from './dto/declare-mortality.dto';

@Controller('lots')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LotsController {
  constructor(private service: LotsService) {}

  @Get()
  async findAll(@CurrentUser('tenantId') tenantId: string) {
    return this.service.findAll(tenantId);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.findOne(id, tenantId);
  }

  @Get(':id/movements')
  async findMovements(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.findMovements(id, tenantId);
  }

  @Post()
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateLotDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.create(dto, tenantId);
  }

  @Patch(':id')
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateLotDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.update(id, dto, tenantId);
  }

  @Post(':id/mortality')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'employee')
  @HttpCode(HttpStatus.CREATED)
  async declareMortality(
    @Param('id') id: string,
    @Body() dto: DeclareMortalityDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.declareMortality(id, dto, tenantId);
  }
}