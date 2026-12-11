import { Module } from '@nestjs/common';
import { AvicultureService } from './aviculture.service';
import { AvicultureController } from './aviculture.controller';

@Module({
  controllers: [AvicultureController],
  providers: [AvicultureService],
  exports: [AvicultureService],
})
export class AvicultureModule {}