import { ApiProperty } from '@nestjs/swagger';

export class CourseAccessDto {
  @ApiProperty() course!: string;
}
export class LibraryEntryDto extends CourseAccessDto {
  @ApiProperty({ format: 'uuid' }) licenseId!: string;
}
export class ClaimPreviewDto extends CourseAccessDto {
  @ApiProperty() title!: string;
  @ApiProperty() disabled!: boolean;
  @ApiProperty() available!: boolean;
  @ApiProperty() owned!: boolean;
}
export class BatchDto extends CourseAccessDto {
  @ApiProperty({ format: 'uuid' }) courseId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() orderId!: string;
  @ApiProperty() link!: string;
  @ApiProperty() disabled!: boolean;
  @ApiProperty() quantity!: number;
  @ApiProperty() remaining!: number;
}
