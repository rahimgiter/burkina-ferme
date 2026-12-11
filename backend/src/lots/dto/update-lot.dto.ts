import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PRODUCTION_TYPES } from './create-lot.dto';

export class UpdateLotDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  species?: string;

  @IsOptional()
  @IsString()
  @IsIn(PRODUCTION_TYPES)
  productionType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  breed?: string;

  @IsOptional()
  @IsString()
  siteId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}