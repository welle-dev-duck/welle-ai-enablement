import { ApiProperty } from '@nestjs/swagger';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
export class NoticeDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() subject!: string;
  @ApiProperty() detail!: string;
  @ApiProperty() href!: string;
  @ApiProperty() unread!: boolean;
  @ApiProperty() createdAt!: Date;
}
export class InboxDto {
  @ApiProperty({ type: [NoticeDto] }) data!: NoticeDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}

export class NoticeStatusDto {
  @ApiProperty() hasUnread!: boolean;
}
