import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsUUID, Max, Min, ValidateIf } from 'class-validator';

export class CursorPaginationRequestDto {
  @ApiPropertyOptional({
    description: 'UUIDv7 ID of the final record from the previous page',
    format: 'uuid',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID('7')
  cursor?: string;

  @ApiPropertyOptional({
    description:
      'UUIDv7 ID of the first record on the current page. Use this to fetch newer records.',
    format: 'uuid',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID('7')
  before?: string;

  @ApiPropertyOptional({ default: 10, maximum: 100, minimum: 1 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
