import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class RecordMirageDto {
  @IsString() mirageDate: string;
  @IsInt() @Min(0) fertileEggs: number;
  @IsInt() @Min(0) discardedEggs: number;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}