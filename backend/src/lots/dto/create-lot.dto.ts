import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export const PRODUCTION_TYPES = [
  'ponte',
  'chair',
  'reproduction',
  'mixte',
  'lait',
  'autre',
];

export class CreateLotDto {
  @IsString()
  @IsNotEmpty()
  exploitationId: string;

  @IsOptional()
  @IsString()
  siteId?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  species: string;

  @IsString()
  @IsIn(PRODUCTION_TYPES)
  productionType: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  breed?: string;

  @IsOptional()
  @IsString()
  arrivalDate?: string;

  @IsInt()
  @Min(1)
  @Max(1000000)
  initialCount: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}