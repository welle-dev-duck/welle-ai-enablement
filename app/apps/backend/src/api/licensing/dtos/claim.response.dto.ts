import { ApiProperty } from '@nestjs/swagger';
import { CourseSlug } from '../../catalog/types/course.types.js';

export class CourseAccessDto {
  @ApiProperty({ enum: Object.values(CourseSlug) }) course!: CourseSlug;
}
export class ClaimPreviewDto extends CourseAccessDto {
  @ApiProperty() available!: boolean;
  @ApiProperty() owned!: boolean;
}
export class BatchDto extends CourseAccessDto {
  @ApiProperty() orderId!: string;
  @ApiProperty() link!: string;
  @ApiProperty() disabled!: boolean;
  @ApiProperty() quantity!: number;
  @ApiProperty() remaining!: number;
}
