import { Module } from '@nestjs/common';
import { VentesService } from './ventes.service';
import { VentesController } from './ventes.controller';
import { ClientsService } from './clients.service';
import { ClientsController } from './clients.controller';
import { PdfService } from './pdf.service';

@Module({
  controllers: [VentesController, ClientsController],
  providers: [VentesService, ClientsService, PdfService],
  exports: [VentesService, ClientsService, PdfService],
})
export class VentesModule {}