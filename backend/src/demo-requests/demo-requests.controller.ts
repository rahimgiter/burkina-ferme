import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { DemoRequestsService } from './demo-requests.service';
import { DemoRequestDto } from '../auth/dto/demo-request.dto';

@Controller('demo-requests')
export class DemoRequestsController {
  constructor(private service: DemoRequestsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: DemoRequestDto) {
    return this.service.create(dto);
  }
}