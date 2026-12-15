import { RequirementsDto } from './completion.response.dto.js';
import { AssessmentDto } from './assessment.response.dto.js';
import { PracticeDto } from './practice.response.dto.js';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BlockKind } from '../../catalog/types/course.types.js';

export class TermDto {
  @ApiProperty() term!: string;
  @ApiProperty() definition!: string;
}
export class GuideFrameDto {
  @ApiProperty() screen!: string;
  @ApiProperty() explanation!: string;
  @ApiPropertyOptional() percent?: number;
}
export class LessonBlockDto {
  @ApiPropertyOptional({ type: [GuideFrameDto] }) frames?: GuideFrameDto[];
  @ApiPropertyOptional({ type: PracticeDto }) practice?: PracticeDto;
  @ApiPropertyOptional() url?: string;
  @ApiPropertyOptional() filename?: string;
  @ApiPropertyOptional({ type: [TermDto] }) terms?: TermDto[];
  @ApiProperty({ enum: [...BlockKind] }) kind!: (typeof BlockKind)[number];
  @ApiProperty() text!: string;
  @ApiPropertyOptional() emphasis?: string;
  @ApiPropertyOptional({ type: [String] }) steps?: string[];
}
export class LessonOutlineDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ format: 'uuid' }) chapterId!: string;
  @ApiProperty() chapter!: string;
  @ApiProperty() completed!: boolean;
  @ApiProperty() added!: boolean;
}
export class PlaybackDto {
  @ApiProperty({ format: 'uuid' }) lesson!: string;
  @ApiProperty() voice!: string;
  @ApiProperty() rate!: number;
  @ApiProperty({ type: 'integer' }) offset!: number;
}
export class RecordingDto {
  @ApiProperty() voice!: string;
  @ApiProperty() label!: string;
  @ApiProperty() url!: string;
  @ApiProperty({ type: [Number] }) times!: number[];
}
export class PlayerDto extends LessonOutlineDto {
  @ApiProperty({ type: RequirementsDto }) status!: RequirementsDto;
  @ApiProperty({ type: [AssessmentDto] }) assessments!: AssessmentDto[];
  @ApiProperty({ type: PlaybackDto, nullable: true })
  playback!: PlaybackDto | null;
  @ApiProperty({ type: [RecordingDto] }) recordings!: RecordingDto[];
  @ApiProperty({ type: [String] }) sentences!: string[];
  @ApiProperty({ type: 'integer' }) position!: number;
  @ApiProperty({ type: 'integer' }) version!: number;
  @ApiProperty({ type: [LessonOutlineDto] }) outline!: LessonOutlineDto[];
  @ApiProperty({ type: [LessonBlockDto] }) blocks!: LessonBlockDto[];
}

export class ReadingDto {
  @ApiProperty({ format: 'uuid' }) lesson!: string;
  @ApiProperty({ type: 'integer' }) position!: number;
  @ApiProperty() completed!: boolean;
}
export class CourseProgressDto extends RequirementsDto {
  @ApiProperty({ type: 'integer' }) total!: number;
  @ApiProperty({ type: 'integer' }) completed!: number;
  @ApiProperty() started!: boolean;
}
