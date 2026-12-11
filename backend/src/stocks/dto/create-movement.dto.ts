import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { MOVEMENT_TYPES } from '../stocks.constants';

export class CreateMovementDto {
  @IsString()
  @IsNotEmpty()
  itemId: string;

  @IsOptional()
  @IsString()
  siteId?: string;

  @IsString()
  @IsIn(MOVEMENT_TYPES as unknown as string[])
  type: string;

  @IsNumber()
  @Min(0.0001)
  quantity: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  unitCost?: number;

  @IsOptional()
  @IsString()
  date?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  reason?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  reference?: string;
}