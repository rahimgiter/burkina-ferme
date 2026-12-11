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
import { StocksService } from './stocks.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { CreateMovementDto } from './dto/create-movement.dto';

@Controller('stocks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StocksController {
  constructor(private service: StocksService) {}

  @Get('items')
  async findAll(@CurrentUser('tenantId') tenantId: string) {
    return this.service.findAll(tenantId);
  }

  @Get('items/:id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.findOne(id, tenantId);
  }

  @Post('items')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'warehouse_keeper')
  @HttpCode(HttpStatus.CREATED)
  async createItem(
    @Body() dto: CreateItemDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.createItem(dto, tenantId);
  }

  @Patch('items/:id')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'warehouse_keeper')
  async updateItem(
    @Param('id') id: string,
    @Body() dto: UpdateItemDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.updateItem(id, dto, tenantId);
  }

  @Post('movements')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'warehouse_keeper', 'employee')
  @HttpCode(HttpStatus.CREATED)
  async createMovement(
    @Body() dto: CreateMovementDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.createMovement(dto, tenantId, userId);
  }

  @Get('stats')
  async getStats(@CurrentUser('tenantId') tenantId: string) {
    return this.service.getStats(tenantId);
  }
}