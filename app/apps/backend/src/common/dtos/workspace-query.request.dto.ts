import { Transform } from 'class-transformer';
import {
  IsIn,
  IsObject,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { DirectoryStatus } from '../types/directory.types.js';
import { CursorPaginationRequestDto } from './cursor-pagination.request.dto.js';

export class ListWorkspaceDto extends CursorPaginationRequestDto {
  @ValidateIf((_, v) => v !== undefined)
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  })
  @IsObject()
  where?: Record<string, unknown>;

  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(200)
  search?: string;
  @ValidateIf((_, v) => v !== undefined)
  @IsIn(Object.values(DirectoryStatus))
  status?: DirectoryStatus;
}
