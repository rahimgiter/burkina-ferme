import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { REVENUE_CATEGORIES } from '../finances.constants';

export class CreateRevenueDto {
  @IsString() @IsNotEmpty() exploitationId: string;
  @IsString() @IsNotEmpty() date: string;
  @IsString() @IsIn(REVENUE_CATEGORIES as unknown as string[]) category: string;
  @IsInt() @Min(1) amount: number;
  @IsString() @IsNotEmpty() @MaxLength(200) description: string;
  @IsOptional() @IsString() @MaxLength(100) reference?: string;
}