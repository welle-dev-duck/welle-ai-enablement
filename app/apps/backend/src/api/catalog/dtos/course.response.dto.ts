import { ApiProperty } from '@nestjs/swagger';
import { CourseSlug } from '../types/course.types.js';

export class CourseSummaryDto {
  @ApiProperty({ enum: Object.values(CourseSlug) }) slug!: CourseSlug;
  @ApiProperty() title!: string;
  @ApiProperty() description!: string;
  @ApiProperty() price!: number;
  @ApiProperty() level!: string;
  @ApiProperty({ type: [String] }) chapters!: string[];
}
export class PilotLessonDto {
  @ApiProperty() title!: string;
  @ApiProperty() introduction!: string;
  @ApiProperty() example!: string;
  @ApiProperty() question!: string;
  @ApiProperty() answer!: string;
}
