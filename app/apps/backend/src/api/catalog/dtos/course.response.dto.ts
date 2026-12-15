import { ApiProperty } from '@nestjs/swagger';
import { CourseCover } from '../types/course.types.js';

export class CourseSummaryDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() lessonCount!: number;
  @ApiProperty() listed!: boolean;
  @ApiProperty() contentVersion!: number;
  @ApiProperty() version!: number;
  @ApiProperty() slug!: string;
  @ApiProperty({ enum: [...CourseCover] }) cover!: (typeof CourseCover)[number];
  @ApiProperty() label!: string;
  @ApiProperty() duration!: string;
  @ApiProperty() language!: string;
  @ApiProperty() prerequisite!: string;
  @ApiProperty() title!: string;
  @ApiProperty() description!: string;
  @ApiProperty() price!: number;
  @ApiProperty() level!: string;
  @ApiProperty({ type: [String] }) chapters!: string[];
}
export class PilotLessonDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'uuid' }) chapterId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() introduction!: string;
  @ApiProperty() example!: string;
  @ApiProperty() question!: string;
  @ApiProperty() answer!: string;
}
