import { IsIn, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export const PAYMENT_METHODS = [
  'cash',
  'mobile_money',
  'bank_transfer',
  'check',
  'credit',
] as const;

export class CreatePaymentDto {
  @IsNumber()
  @Min(1)
  amount: number;

  @IsString()
  @IsIn(PAYMENT_METHODS as unknown as string[])
  method: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  reference?: string;

  @IsOptional()
  @IsString()
  date?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}