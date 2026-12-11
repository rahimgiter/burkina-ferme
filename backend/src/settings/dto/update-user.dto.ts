import { IsBoolean, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { USER_ROLES } from './create-user.dto';

export class UpdateUserSettingsDto {
  @IsOptional() @IsString() @MaxLength(100) firstName?: string;
  @IsOptional() @IsString() @MaxLength(100) lastName?: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @IsIn(USER_ROLES) role?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
}