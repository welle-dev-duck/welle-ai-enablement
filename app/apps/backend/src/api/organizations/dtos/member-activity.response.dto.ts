import { ApiProperty } from '@nestjs/swagger';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
export class MemberActivityResponseDto {
  id!: string;
  action!: string;
  target!: string;
  @ApiProperty({ type: String, nullable: true }) quoteId!: string | null;
  @ApiProperty({ type: String, nullable: true }) projectId!: string | null;
  createdAt!: string;
}
export class MemberActivityPageResponseDto {
  @ApiProperty({ type: [MemberActivityResponseDto] })
  data!: MemberActivityResponseDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
