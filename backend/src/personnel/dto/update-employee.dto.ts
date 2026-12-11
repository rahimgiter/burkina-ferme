import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { EMPLOYEE_POSITIONS, EMPLOYEE_STATUS } from '../personnel.constants';

export class UpdateEmployeeDto {
  @IsOptional() @IsString() @MaxLength(100) firstName?: string;
  @IsOptional() @IsString() @MaxLength(100) lastName?: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @MaxLength(150) email?: string;
  @IsOptional() @IsString() @IsIn(EMPLOYEE_POSITIONS as unknown as string[]) position?: string;
  @IsOptional() @IsString() siteId?: string;
  @IsOptional() @IsString() @IsIn(EMPLOYEE_STATUS as unknown as string[]) status?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}