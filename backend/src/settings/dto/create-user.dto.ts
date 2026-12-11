import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export const USER_ROLES = ['owner', 'admin', 'site_manager', 'employee', 'veterinarian', 'cashier', 'warehouse_keeper'];

export class CreateUserSettingsDto {
  @IsEmail() email: string;
  @IsString() @IsNotEmpty() @MinLength(8) password: string;
  @IsString() @IsNotEmpty() @MaxLength(100) firstName: string;
  @IsString() @IsNotEmpty() @MaxLength(100) lastName: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsString() @IsIn(USER_ROLES) role: string;
}