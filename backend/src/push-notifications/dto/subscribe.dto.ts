import { IsNotEmpty, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class SubscriptionKeysDto {
  @IsString() @IsNotEmpty() p256dh: string;
  @IsString() @IsNotEmpty() auth: string;
}

export class SubscribeDto {
  @IsString() @IsNotEmpty() endpoint: string;
  @IsObject() @ValidateNested() @Type(() => SubscriptionKeysDto) keys: SubscriptionKeysDto;
  @IsOptional() @IsString() userAgent?: string;
}