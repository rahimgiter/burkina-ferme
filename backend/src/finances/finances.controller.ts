import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { FinancesService } from './finances.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { CreateRevenueDto } from './dto/create-revenue.dto';
import { ClosePeriodDto } from './dto/close-period.dto';

@Controller('finances')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FinancesController {
  constructor(private service: FinancesService) {}

  @Get('expenses')
  async findExpenses(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.findExpenses(tenantId, from, to);
  }

  @Get('revenues')
  async findRevenues(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.findRevenues(tenantId, from, to);
  }

  @Get('stats')
  async getStats(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.getStats(tenantId, from, to);
  }

  @Post('expenses')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'cashier')
  @HttpCode(HttpStatus.CREATED)
  async createExpense(
    @Body() dto: CreateExpenseDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.createExpense(dto, tenantId, userId);
  }

  @Post('revenues')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'cashier')
  @HttpCode(HttpStatus.CREATED)
  async createRevenue(
    @Body() dto: CreateRevenueDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.createRevenue(dto, tenantId, userId);
  }

  @Get('closures')
  async listClosures(@CurrentUser('tenantId') tenantId: string) {
    return this.service.listClosures(tenantId);
  }

  @Post('closures')
  @Roles('owner', 'admin', 'super_admin')
  @HttpCode(HttpStatus.CREATED)
  async closePeriod(
    @Body() dto: ClosePeriodDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.closePeriod(dto, tenantId, userId);
  }
}