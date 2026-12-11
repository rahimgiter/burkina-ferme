import { IsEmail, IsString, IsOptional, MinLength } from 'class-validator';

export class DemoRequestDto {
  @IsString()
  @MinLength(2)
  fullName: string;

  @IsEmail()
  email: string;

  @IsString()
  phone: string;

  @IsOptional()
  @IsString()
  farmName?: string;

  @IsOptional()
  @IsString()
  farmType?: string;

  @IsOptional()
  @IsString()
  message?: string;
}