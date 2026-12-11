import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ImportExportService } from './import-export.service';
import { IMPORT_TEMPLATES, ImportType } from './import-export.constants';
import { ValidateImportDto } from './dto/validate-import.dto';

@Controller('import-export')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ImportExportController {
  constructor(private service: ImportExportService) {}

  @Get('templates')
  async listTemplates() {
    return Object.values(IMPORT_TEMPLATES);
  }

  @Get('templates/:type/download')
  async downloadTemplate(@Param('type') type: string, @Res() res: Response) {
    const buffer = this.service.generateTemplate(type as ImportType);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', `attachment; filename="modele-${type}.xlsx"`);
    res.send(buffer);
  }

  @Post('validate')
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  @UseInterceptors(FileInterceptor('file'))
  async validate(
    @UploadedFile() file: any,
    @Body() dto: ValidateImportDto,
  ) {
    if (!file) throw new Error('Fichier manquant');
    return this.service.validateImport(
      dto.type as ImportType,
      file.buffer,
      dto.exploitationId,
    );
  }

  @Post('execute')
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  @UseInterceptors(FileInterceptor('file'))
  async execute(
    @UploadedFile() file: any,
    @Body() dto: ValidateImportDto,
    @CurrentUser('id') userId: string,
  ) {
    if (!file) throw new Error('Fichier manquant');
    return this.service.executeImport(
      dto.type as ImportType,
      file.buffer,
      dto.exploitationId,
      userId,
    );
  }

  @Get('export/full')
  @Roles('owner', 'admin', 'super_admin')
  async exportFull(@CurrentUser('tenantId') tenantId: string) {
    return this.service.exportFull(tenantId);
  }
}