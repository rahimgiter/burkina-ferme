import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { TASK_PRIORITIES, TASK_RECURRENCE, TASK_STATUSES } from '../personnel.constants';

export class UpdateTaskDto {
  @IsOptional() @IsString() @MaxLength(200) title?: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string;
  @IsOptional() @IsString() @IsIn(TASK_PRIORITIES as unknown as string[]) priority?: string;
  @IsOptional() @IsString() @IsIn(TASK_STATUSES as unknown as string[]) status?: string;
  @IsOptional() @IsString() dueDate?: string;
  @IsOptional() @IsString() @IsIn(TASK_RECURRENCE as unknown as string[]) recurrence?: string;
  @IsOptional() @IsString() assigneeId?: string;
  @IsOptional() @IsString() siteId?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}