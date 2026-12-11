import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { EXPENSE_CATEGORIES } from '../finances.constants';

export class CreateExpenseDto {
  @IsString() @IsNotEmpty() exploitationId: string;
  @IsString() @IsNotEmpty() date: string;
  @IsString() @IsIn(EXPENSE_CATEGORIES as unknown as string[]) category: string;
  @IsInt() @Min(1) amount: number;
  @IsString() @IsNotEmpty() @MaxLength(200) description: string;
  @IsOptional() @IsString() @MaxLength(100) reference?: string;
}