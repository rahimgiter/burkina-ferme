import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { PersonnelService } from './personnel.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Controller('personnel')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PersonnelController {
  constructor(private service: PersonnelService) {}

  @Get('employees')
  async findEmployees(@CurrentUser('tenantId') tenantId: string) {
    return this.service.findEmployees(tenantId);
  }

  @Post('employees')
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  @HttpCode(HttpStatus.CREATED)
  async createEmployee(
    @Body() dto: CreateEmployeeDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.createEmployee(dto, tenantId);
  }

  @Patch('employees/:id')
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  async updateEmployee(
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.updateEmployee(id, dto, tenantId);
  }

  @Get('tasks')
  async findTasks(
    @CurrentUser('tenantId') tenantId: string,
    @Query('status') status?: string,
    @Query('assigneeId') assigneeId?: string,
  ) {
    return this.service.findTasks(tenantId, status, assigneeId);
  }

  @Post('tasks')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'employee')
  @HttpCode(HttpStatus.CREATED)
  async createTask(
    @Body() dto: CreateTaskDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.createTask(dto, tenantId);
  }

  @Patch('tasks/:id')
  @Roles('owner', 'admin', 'super_admin', 'site_manager', 'employee')
  async updateTask(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.updateTask(id, dto, tenantId);
  }

  @Delete('tasks/:id')
  @Roles('owner', 'admin', 'super_admin', 'site_manager')
  async deleteTask(
    @Param('id') id: string,
    @CurrentUser('tenantId') tenantId: string,
  ) {
    return this.service.deleteTask(id, tenantId);
  }

  @Get('stats')
  async getStats(@CurrentUser('tenantId') tenantId: string) {
    return this.service.getStats(tenantId);
  }
}