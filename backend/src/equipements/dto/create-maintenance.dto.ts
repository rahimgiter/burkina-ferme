import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { MAINTENANCE_TYPES } from '../equipements.constants';

export class CreateMaintenanceDto {
  @IsString() @IsNotEmpty() equipmentId: string;
  @IsString() @IsIn(MAINTENANCE_TYPES as unknown as string[]) type: string;
  @IsString() @IsNotEmpty() date: string;
  @IsString() @IsNotEmpty() @MaxLength(500) description: string;
  @IsOptional() @IsInt() @Min(0) cost?: number;
  @IsOptional() @IsString() @MaxLength(150) performedBy?: string;
  @IsOptional() @IsString() @MaxLength(300) partsUsed?: string;
  @IsOptional() @IsString() nextDueDate?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}