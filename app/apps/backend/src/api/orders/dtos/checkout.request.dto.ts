import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsIn, IsInt, Min, Max } from 'class-validator';
import { CourseSlug } from '../../catalog/types/course.types.js';

export class CheckoutDto {
  @ApiProperty({ enum: Object.values(CourseSlug) })
  @IsIn(Object.values(CourseSlug))
  course!: CourseSlug;
  @ApiProperty() @IsUUID('7') requestId!: string;
}
export class TeamCheckoutDto extends CheckoutDto {
  @ApiProperty() @IsUUID('7') teamId!: string;
  @ApiProperty() @IsInt() @Min(1) @Max(100) quantity!: number;
}
