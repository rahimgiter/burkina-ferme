import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { EQUIPMENT_CATEGORIES, EQUIPMENT_STATUS } from '../equipements.constants';

export class CreateEquipmentDto {
  @IsString() @IsNotEmpty() exploitationId: string;
  @IsString() @IsNotEmpty() @MaxLength(50) code: string;
  @IsString() @IsNotEmpty() @MaxLength(150) name: string;
  @IsString() @IsIn(EQUIPMENT_CATEGORIES as unknown as string[]) category: string;
  @IsOptional() @IsString() @MaxLength(100) brand?: string;
  @IsOptional() @IsString() @MaxLength(100) model?: string;
  @IsOptional() @IsString() @MaxLength(100) serialNumber?: string;
  @IsOptional() @IsString() acquisitionDate?: string;
  @IsOptional() @IsInt() @Min(0) acquisitionCost?: number;
  @IsOptional() @IsString() @MaxLength(200) location?: string;
  @IsOptional() @IsString() siteId?: string;
  @IsOptional() @IsString() @IsIn(EQUIPMENT_STATUS as unknown as string[]) status?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}