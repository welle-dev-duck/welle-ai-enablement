import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { BulkLimits } from '../types/bulk.types.js';
import { VersionDto } from './version.request.dto.js';

export class BulkEntryDto extends VersionDto {
  @IsUUID('7') id!: string;
}

export class BulkSelectionDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(BulkLimits.MAX_SELECTION)
  @ValidateNested({ each: true })
  @Type(() => BulkEntryDto)
  entries!: BulkEntryDto[];
}

export class BulkArchiveDto extends BulkSelectionDto {
  @IsBoolean() archived!: boolean;
}
