import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ADMINISTRATION_ROUTES, HEALTH_EVENT_TYPES } from '../sante.constants';

export class CreateHealthEventDto {
  @IsString() @IsNotEmpty() exploitationId: string;
  @IsString() @IsNotEmpty() lotId: string;
  @IsString() @IsIn(HEALTH_EVENT_TYPES as unknown as string[]) type: string;
  @IsString() @IsNotEmpty() date: string;

  @IsOptional() @IsString() @MaxLength(150) productName?: string;
  @IsOptional() @IsString() @MaxLength(100) productBatch?: string;
  @IsOptional() @IsString() @MaxLength(50) dose?: string;
  @IsOptional() @IsString() @IsIn(ADMINISTRATION_ROUTES as unknown as string[]) route?: string;
  @IsOptional() @IsString() @MaxLength(150) responsibleName?: string;
  @IsOptional() @IsInt() @Min(0) withdrawalDays?: number;
  @IsOptional() @IsString() nextDueDate?: string;
  @IsOptional() @IsString() @MaxLength(1000) observations?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}