import { ApiProperty } from '@nestjs/swagger';
import { CourseSlug } from '../../catalog/types/course.types.js';
export class OrderDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: Object.values(CourseSlug) }) course!: CourseSlug;
  @ApiProperty() quantity!: number;
  @ApiProperty() unitPrice!: number;
  @ApiProperty() currency!: string;
  @ApiProperty() createdAt!: Date;
}
