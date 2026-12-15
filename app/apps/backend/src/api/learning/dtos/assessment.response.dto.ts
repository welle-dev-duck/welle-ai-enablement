import { ApiProperty } from '@nestjs/swagger';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
import { assessmentKinds } from '../../catalog/types/course.types.js';
import type { AssessmentKind } from '../types/assessment.types.js';
export class AssessmentQuestionDto {
  @ApiProperty() milestone!: boolean;
  @ApiProperty() prompt!: string;
  @ApiProperty({ type: [String] }) options!: string[];
}
export class AssessmentDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'uuid' }) requestId!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ enum: [...assessmentKinds] }) kind!: AssessmentKind;
  @ApiProperty({ type: 'integer', nullable: true }) threshold!: number | null;
  @ApiProperty({ type: [AssessmentQuestionDto] })
  questions!: AssessmentQuestionDto[];
}
export class AssessmentResultDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ type: 'integer' }) version!: number;
  @ApiProperty({ type: 'integer' }) score!: number;
  @ApiProperty({ type: 'boolean', nullable: true }) passed!: boolean | null;
  @ApiProperty({ type: [Number] }) answers!: number[];
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
}
export class AssessmentHistoryDto {
  @ApiProperty({ type: [AssessmentResultDto] }) data!: AssessmentResultDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
