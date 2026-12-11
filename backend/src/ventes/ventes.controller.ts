import {
  Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, Res, UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { VentesService } from './ventes.service';
import { PdfService } from './pdf.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateSaleDto } from './dto/create-sale.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Controller('ventes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VentesController {
  constructor(
    private service: VentesService,
    private pdfService: PdfService,
  ) {}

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

  @Get(':id/pdf')
  async downloadPdf(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
    @Res() res: Response,
  ) {
    const buffer = await this.pdfService.generateInvoicePdf(id, tenantId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="facture-${id}.pdf"`);
    res.setHeader('Content-Length', buffer.length.toString());
    res.end(buffer);
  }

  @Post()
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'employee')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateSaleDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.create(dto, tenantId);
  }

  @Post(':id/payments')
  @Roles('owner', 'admin', 'super_admin', 'cashier')
  @HttpCode(HttpStatus.CREATED)
  async recordPayment(
    @Param('id') saleId: string,
    @Body() dto: CreatePaymentDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.recordPayment(saleId, dto, tenantId);
  }

  @Post(':id/cancel')
  @Roles('owner', 'admin', 'super_admin')
  @HttpCode(HttpStatus.OK)
  async cancel(
    @Param('id') saleId: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.cancel(saleId, tenantId);
  }
}