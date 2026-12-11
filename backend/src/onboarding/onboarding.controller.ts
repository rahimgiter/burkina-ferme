import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Post, UseGuards,
} from '@nestjs/common';
import { OnboardingService } from './onboarding.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';

@Controller('onboarding')
@UseGuards(JwtAuthGuard)
export class OnboardingController {
  constructor(private service: OnboardingService) {}

  @Get('status')
  async getStatus(@CurrentUser('tenantId') tenantId: string) {
    return this.service.getStatus(tenantId);
  }

  @Post('complete')
  @HttpCode(HttpStatus.OK)
  async complete(
    @Body() dto: CompleteOnboardingDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.complete(tenantId, dto);
  }

  @Post('tour-complete')
  @HttpCode(HttpStatus.OK)
  async completeTour(@CurrentUser('tenantId') tenantId: string) {
    return this.service.completeTour(tenantId);
  }

  @Post('tour-reset')
  @HttpCode(HttpStatus.OK)
  async resetTour(@CurrentUser('tenantId') tenantId: string) {
    return this.service.resetTour(tenantId);
  }

  @Post('demo')
  @HttpCode(HttpStatus.CREATED)
  async createDemo(@CurrentUser('tenantId') tenantId: string) {
    return this.service.createDemo(tenantId);
  }

  @Delete('demo')
  async deleteDemo(@CurrentUser('tenantId') tenantId: string) {
    return this.service.deleteDemo(tenantId);
  }
}