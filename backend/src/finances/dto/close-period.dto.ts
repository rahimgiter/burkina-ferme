import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class ClosePeriodDto {
  @IsString() exploitationId: string;
  @IsInt() @Min(2000) @Max(2100) year: number;
  @IsInt() @Min(1) @Max(12) month: number;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}