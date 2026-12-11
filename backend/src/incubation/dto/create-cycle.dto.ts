import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { INCUBABLE_SPECIES } from '../incubation.constants';

export class CreateCycleDto {
  @IsString() @IsNotEmpty() exploitationId: string;
  @IsString() @IsNotEmpty() incubatorId: string;
  @IsString() @IsIn(INCUBABLE_SPECIES as unknown as string[]) species: string;
  @IsInt() @Min(1) eggCount: number;
  @IsString() @IsNotEmpty() startedAt: string;
  @IsOptional() @IsInt() @Min(1) incubationDays?: number;
  @IsOptional() @IsString() @MaxLength(200) eggOrigin?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}