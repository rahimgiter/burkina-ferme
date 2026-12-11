import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { INCUBATOR_STATUS } from '../incubation.constants';

export class CreateIncubatorDto {
  @IsString() @IsNotEmpty() exploitationId: string;
  @IsString() @IsNotEmpty() @MaxLength(50) code: string;
  @IsString() @IsNotEmpty() @MaxLength(100) name: string;
  @IsInt() @Min(1) capacity: number;
  @IsOptional() @IsString() @MaxLength(200) location?: string;
  @IsOptional() @IsString() @IsIn(INCUBATOR_STATUS as unknown as string[]) status?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}