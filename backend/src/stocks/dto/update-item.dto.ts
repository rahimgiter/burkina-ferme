import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ITEM_CATEGORIES, ITEM_UNITS } from '../stocks.constants';

export class UpdateItemDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  name?: string;

  @IsOptional()
  @IsString()
  @IsIn(ITEM_CATEGORIES as unknown as string[])
  category?: string;

  @IsOptional()
  @IsString()
  @IsIn(ITEM_UNITS as unknown as string[])
  unit?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minStock?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  referencePrice?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}