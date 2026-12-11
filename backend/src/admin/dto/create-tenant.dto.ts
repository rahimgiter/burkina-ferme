import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateTenantDto {
  @IsString() @IsNotEmpty() @MaxLength(100) tenantName: string;
  @IsString() @IsNotEmpty() @MaxLength(50) tenantSlug: string;
  @IsEmail() email: string;
  @IsString() @IsNotEmpty() @MinLength(8) password: string;
  @IsString() @IsNotEmpty() @MaxLength(100) firstName: string;
  @IsString() @IsNotEmpty() @MaxLength(100) lastName: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @MaxLength(150) exploitationName?: string;
}