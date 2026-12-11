import {
  Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SuperAdminGuard } from './guards/super-admin.guard';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { UpdateDemoRequestDto } from './dto/update-demo-request.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, SuperAdminGuard)
export class AdminController {
  constructor(private service: AdminService) {}

  @Get('stats')
  async getStats() {
    return this.service.getStats();
  }

  @Get('tenants')
  async listTenants() {
    return this.service.listTenants();
  }

  @Get('tenants/:id')
  async getTenant(@Param('id') id: string) {
    return this.service.getTenant(id);
  }

  @Post('tenants')
  @HttpCode(HttpStatus.CREATED)
  async createTenant(@Body() dto: CreateTenantDto) {
    return this.service.createTenant(dto);
  }

  @Patch('tenants/:id')
  async updateTenant(@Param('id') id: string, @Body() dto: UpdateTenantDto) {
    return this.service.updateTenant(id, dto);
  }

  @Get('demo-requests')
  async listDemoRequests(@Query('status') status?: string) {
    return this.service.listDemoRequests(status);
  }

  @Patch('demo-requests/:id')
  async updateDemoRequest(
    @Param('id') id: string,
    @Body() dto: UpdateDemoRequestDto,
  ) {
    return this.service.updateDemoRequest(id, dto);
  }

  @Post('demo-requests/:id/convert')
  @HttpCode(HttpStatus.CREATED)
  async convertDemoRequest(@Param('id') id: string) {
    return this.service.convertDemoRequest(id);
  }
}