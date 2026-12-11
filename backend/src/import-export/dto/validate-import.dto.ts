import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { IMPORT_TYPES } from '../import-export.constants';

export class ValidateImportDto {
  @IsString() @IsNotEmpty() exploitationId: string;
  @IsString() @IsIn(IMPORT_TYPES as unknown as string[]) type: string;
}