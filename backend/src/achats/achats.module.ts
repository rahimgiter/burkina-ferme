import { Module } from '@nestjs/common';
import { AchatsService } from './achats.service';
import { AchatsController } from './achats.controller';
import { SuppliersService } from './suppliers.service';
import { SuppliersController } from './suppliers.controller';

@Module({
  controllers: [AchatsController, SuppliersController],
  providers: [AchatsService, SuppliersService],
  exports: [AchatsService, SuppliersService],
})
export class AchatsModule {}