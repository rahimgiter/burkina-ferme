import { Type } from 'class-transformer';
import {
  ArrayMinSize, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, Min, ValidateNested,
} from 'class-validator';

export class ReceptionLineDto {
  @IsString() @IsNotEmpty() lineId: string;
  @IsNumber() @Min(0) receivedQty: number;
}

export class ReceivePurchaseDto {
  @IsString() @IsNotEmpty() date: string;
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => ReceptionLineDto)
  lines: ReceptionLineDto[];
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() siteId?: string;
}