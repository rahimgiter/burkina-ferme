import { Module } from '@nestjs/common';
import { RapportsService } from './rapports.service';
import { RapportsController } from './rapports.controller';
import { RapportsExportService } from './rapports-export.service';

@Module({
  controllers: [RapportsController],
  providers: [RapportsService, RapportsExportService],
  exports: [RapportsService],
})
export class RapportsModule {}