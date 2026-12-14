import { ApiProperty } from '@nestjs/swagger';

export class CursorPaginationMetadataResponseDto {
  @ApiProperty({ example: false })
  has_next_page!: boolean;

  @ApiProperty({ nullable: true, type: String, format: 'uuid' })
  next_cursor!: string | null;

  @ApiProperty({ nullable: true, type: String, format: 'uuid' })
  previous_cursor!: string | null;

  @ApiProperty({ example: 10 })
  page_size!: number;

  @ApiProperty({ example: 42 })
  total_count!: number;
}
