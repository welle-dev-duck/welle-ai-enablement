import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';

import { CursorPaginationMetadataResponseDto } from './cursor-pagination-metadata.response.dto.js';

export class PaginatedResponseDto<T> {
  @ApiHideProperty()
  data!: T[];

  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
