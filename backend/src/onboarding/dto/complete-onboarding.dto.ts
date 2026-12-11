import { IsArray, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CompleteOnboardingDto {
  @IsString() @IsNotEmpty() @MaxLength(100) exploitationName: string;
  @IsOptional() @IsString() @MaxLength(100) city?: string;
  @IsOptional() @IsString() @MaxLength(100) country?: string;
  @IsOptional() @IsString() @MaxLength(500) description?: string;

  @IsString() @IsNotEmpty() @MaxLength(100) siteName: string;
  @IsString() @IsNotEmpty() siteType: string;

  @IsOptional() @IsString() @MaxLength(150) lotName?: string;
  @IsOptional() @IsString() lotSpecies?: string;
  @IsOptional() @IsString() lotProductionType?: string;
  @IsOptional() lotInitialCount?: number;

  @IsArray() @IsOptional() activities?: string[];
}