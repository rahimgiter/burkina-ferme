import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { INCUBATOR_STATUS } from '../incubation.constants';

export class UpdateIncubatorDto {
  @IsOptional() @IsString() @MaxLength(100) name?: string;
  @IsOptional() @IsInt() @Min(1) capacity?: number;
  @IsOptional() @IsString() @MaxLength(200) location?: string;
  @IsOptional() @IsString() @IsIn(INCUBATOR_STATUS as unknown as string[]) status?: string;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}