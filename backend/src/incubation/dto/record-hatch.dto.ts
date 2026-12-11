import { IsBoolean, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class RecordHatchDto {
  @IsString() hatchedAt: string;
  @IsInt() @Min(0) hatchedCount: number;
  @IsInt() @Min(0) weakCount: number;
  @IsInt() @Min(0) deadInShell: number;
  @IsOptional() @IsBoolean() createLot?: boolean;
  @IsOptional() @IsString() @MaxLength(150) lotName?: string;
  @IsOptional() @IsString() lotSiteId?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}