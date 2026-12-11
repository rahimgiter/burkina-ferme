import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { TASK_PRIORITIES, TASK_RECURRENCE } from '../personnel.constants';

export class CreateTaskDto {
  @IsString() @IsNotEmpty() exploitationId: string;
  @IsString() @IsNotEmpty() @MaxLength(200) title: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string;
  @IsString() @IsIn(TASK_PRIORITIES as unknown as string[]) priority: string;
  @IsOptional() @IsString() dueDate?: string;
  @IsOptional() @IsString() @IsIn(TASK_RECURRENCE as unknown as string[]) recurrence?: string;
  @IsOptional() @IsString() assigneeId?: string;
  @IsOptional() @IsString() siteId?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}