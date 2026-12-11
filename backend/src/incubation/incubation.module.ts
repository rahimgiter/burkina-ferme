import { Module } from '@nestjs/common';
import { IncubationService } from './incubation.service';
import { IncubationController } from './incubation.controller';

@Module({
  controllers: [IncubationController],
  providers: [IncubationService],
  exports: [IncubationService],
})
export class IncubationModule {}