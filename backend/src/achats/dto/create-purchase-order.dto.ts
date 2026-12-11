import { Type } from 'class-transformer';
import {
  ArrayMinSize, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min, ValidateNested,
} from 'class-validator';

export class PurchaseLineDto {
  @IsOptional() @IsString() itemId?: string;
  @IsString() @IsNotEmpty() @MaxLength(200) description: string;
  @IsNumber() @Min(0.001) quantity: number;
  @IsNumber() @Min(0) unitPrice: number;
}

export class CreatePurchaseOrderDto {
  @IsString() @IsNotEmpty() exploitationId: string;
  @IsOptional() @IsString() supplierId?: string;
  @IsOptional() @IsString() date?: string;
  @IsOptional() @IsString() expectedDate?: string;
  @IsOptional() @IsNumber() @Min(0) discount?: number;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;

  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => PurchaseLineDto)
  lines: PurchaseLineDto[];
}