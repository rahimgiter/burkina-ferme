import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { RapportsService } from './rapports.service';
import { RapportsExportService } from './rapports-export.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('rapports')
@UseGuards(JwtAuthGuard)
export class RapportsController {
  constructor(
    private service: RapportsService,
    private exportService: RapportsExportService,
  ) {}

  @Get('overview')
  async overview(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.overview(tenantId, from, to);
  }

  @Get('ventes')
  async ventes(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.ventes(tenantId, from, to);
  }

  @Get('production')
  async production(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.production(tenantId, from, to);
  }

  @Get('finances')
  async finances(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.finances(tenantId, from, to);
  }

  @Get('elevage')
  async elevage(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.elevage(tenantId, from, to);
  }

  @Get('stocks')
  async stocks(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.stocks(tenantId, from, to);
  }

  @Get('export/pdf')
  async exportPdf(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from: string | undefined,
    @Query('to') to: string | undefined,
    @Res() res: Response,
  ) {
    const buffer = await this.exportService.exportPdf(tenantId, from, to);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="rapport-${new Date().toISOString().slice(0, 10)}.pdf"`);
    res.setHeader('Content-Length', buffer.length.toString());
    res.end(buffer);
  }

  @Get('export/excel')
  async exportExcel(
    @CurrentUser('tenantId') tenantId: string,
    @Query('from') from: string | undefined,
    @Query('to') to: string | undefined,
    @Res() res: Response,
  ) {
    const buffer = await this.exportService.exportExcel(tenantId, from, to);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="rapport-${new Date().toISOString().slice(0, 10)}.xlsx"`);
    res.setHeader('Content-Length', buffer.length.toString());
    res.end(buffer);
  }
}