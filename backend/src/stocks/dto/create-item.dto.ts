import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ITEM_CATEGORIES, ITEM_UNITS } from '../stocks.constants';

export class CreateItemDto {
  @IsString()
  @IsNotEmpty()
  exploitationId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  reference: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @IsString()
  @IsIn(ITEM_CATEGORIES as unknown as string[])
  category: string;

  @IsString()
  @IsIn(ITEM_UNITS as unknown as string[])
  unit: string;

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