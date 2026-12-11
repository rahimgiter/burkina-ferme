import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { EMPLOYEE_POSITIONS, EMPLOYEE_STATUS } from '../personnel.constants';

export class CreateEmployeeDto {
  @IsString() @IsNotEmpty() exploitationId: string;
  @IsString() @IsNotEmpty() @MaxLength(100) firstName: string;
  @IsString() @IsNotEmpty() @MaxLength(100) lastName: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @MaxLength(150) email?: string;
  @IsString() @IsIn(EMPLOYEE_POSITIONS as unknown as string[]) position: string;
  @IsOptional() @IsString() siteId?: string;
  @IsOptional() @IsString() @IsIn(EMPLOYEE_STATUS as unknown as string[]) status?: string;
  @IsOptional() @IsString() hireDate?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}