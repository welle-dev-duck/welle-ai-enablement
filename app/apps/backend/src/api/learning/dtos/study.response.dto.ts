import { ApiProperty } from '@nestjs/swagger';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
import { studyKinds, type StudyKind } from '../types/study.types.js';
export class StudyEntryDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ enum: [...studyKinds] }) kind!: StudyKind;
  @ApiProperty({ type: 'integer' }) position!: number;
  @ApiProperty() text!: string;
}
export class StudyPageDto {
  @ApiProperty({ type: [StudyEntryDto] }) data!: StudyEntryDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
