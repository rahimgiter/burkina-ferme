import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post,
  UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UpdateExploitationSettingsDto } from './dto/update-exploitation.dto';
import { CreateUserSettingsDto } from './dto/create-user.dto';
import { UpdateUserSettingsDto } from './dto/update-user.dto';

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  constructor(private service: SettingsService) {}

  @Get('exploitation')
  async getExploitation(@CurrentUser('tenantId') tenantId: string) {
    return this.service.getExploitation(tenantId);
  }

  @Patch('exploitation')
  @Roles('owner', 'admin', 'super_admin')
  async updateExploitation(
    @Body() dto: UpdateExploitationSettingsDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.updateExploitation(dto, tenantId);
  }

  @Post('exploitation/logo')
  @Roles('owner', 'admin', 'super_admin')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 1024 * 1024 } }))
  async uploadLogo(
    @UploadedFile() file: any,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    if (!file) throw new Error('Fichier manquant');
    return this.service.uploadLogo(file.buffer, file.mimetype, tenantId);
  }

  @Delete('exploitation/logo')
  @Roles('owner', 'admin', 'super_admin')
  async removeLogo(@CurrentUser('tenantId') tenantId: string) {
    return this.service.removeLogo(tenantId);
  }

  @Get('users')
  async listUsers(@CurrentUser('tenantId') tenantId: string) {
    return this.service.listUsers(tenantId);
  }

  @Post('users')
  @Roles('owner', 'admin', 'super_admin')
  @HttpCode(HttpStatus.CREATED)
  async createUser(
    @Body() dto: CreateUserSettingsDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('role') role: string,
  ) {
    return this.service.createUser(dto, tenantId, role);
  }

  @Patch('users/:id')
  @Roles('owner', 'admin', 'super_admin')
  async updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateUserSettingsDto,
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('role') role: string,
  ) {
    return this.service.updateUser(id, dto, tenantId, role);
  }

  @Get('subscription')
  async getSubscription(@CurrentUser('tenantId') tenantId: string) {
    return this.service.getSubscription(tenantId);
  }
}