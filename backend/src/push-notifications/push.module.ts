import { Module, forwardRef } from '@nestjs/common';
import { PushService } from './push.service';
import { PushController } from './push.controller';
import { DailyRemindersService } from './daily-reminders.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [forwardRef(() => NotificationsModule)],
  controllers: [PushController],
  providers: [PushService, DailyRemindersService],
  exports: [PushService, DailyRemindersService],
})
export class PushModule {}