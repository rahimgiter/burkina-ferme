import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DemoRequestsModule } from './demo-requests/demo-requests.module';
import { ExploitationsModule } from './exploitations/exploitations.module';
import { LotsModule } from './lots/lots.module';
import { AvicultureModule } from './aviculture/aviculture.module';
import { StocksModule } from './stocks/stocks.module';
import { VentesModule } from './ventes/ventes.module';
import { FinancesModule } from './finances/finances.module';
import { SanteModule } from './sante/sante.module';
import { IncubationModule } from './incubation/incubation.module';
import { PersonnelModule } from './personnel/personnel.module';
import { EquipementsModule } from './equipements/equipements.module';
import { AchatsModule } from './achats/achats.module';
import { ImportExportModule } from './import-export/import-export.module';
import { SettingsModule } from './settings/settings.module';
import { AdminModule } from './admin/admin.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PushModule } from './push-notifications/push.module';
import { RapportsModule } from './rapports/rapports.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { SyncModule } from './sync/sync.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    UsersModule,
    AuthModule,
    DemoRequestsModule,
    ExploitationsModule,
    LotsModule,
    AvicultureModule,
    StocksModule,
    VentesModule,
    FinancesModule,
    SanteModule,
    IncubationModule,
    PersonnelModule,
    EquipementsModule,
    AchatsModule,
    ImportExportModule,
    SettingsModule,
    AdminModule,
    NotificationsModule,
    PushModule,
    RapportsModule,
    OnboardingModule,
    SyncModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}