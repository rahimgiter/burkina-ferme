import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class UpsertCollectionDto {
  @IsString()
  lotId: string;

  @IsString()
  date: string;

  @IsInt()
  @Min(0)
  totalCollected: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  broken?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  dirty?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  cracked?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  forIncubation?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  sold?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}