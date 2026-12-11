import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateDemoRequestDto {
  @IsOptional() @IsString() @IsIn(['pending', 'contacted', 'converted', 'rejected']) status?: string;
  @IsOptional() @IsString() @MaxLength(1000) notes?: string;
}