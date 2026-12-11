import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateTenantDto {
  @IsOptional() @IsString() @IsIn(['active', 'suspended', 'read_only']) status?: string;
  @IsOptional() @IsString() @IsIn(['demo', 'essai', 'starter', 'pro', 'enterprise']) plan?: string;
}