import { Matches, IsBoolean, IsInt, Min, Max } from 'class-validator';
import { CourseId } from '../../catalog/types/course.types.js';
import { AccessAction } from '../types/staff.types.js';
import { IsUUID, IsEnum } from 'class-validator';
import { IsEmail, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
export class LookupDto extends CursorPaginationRequestDto {
  @ApiProperty() @IsEmail() @MaxLength(254) email!: string;
}
export class StaffAccessDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') userId!: string;
  @ApiProperty({ enum: Object.values(AccessAction) })
  @IsEnum(AccessAction)
  action!: AccessAction;
}
export class GrantDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') userId!: string;
  @ApiProperty({ enum: Object.values(CourseId) })
  @IsEnum(CourseId)
  courseId!: string;
  @ApiProperty() @Matches(/\S/) @MaxLength(500) reason!: string;
}
export class PublicationDto {
  @ApiProperty({ enum: Object.values(CourseId) })
  @IsEnum(CourseId)
  courseId!: string;
  @ApiProperty() @IsInt() @Min(1) version!: number;
  @ApiProperty() @IsInt() @Min(1) @Max(10000000) price!: number;
  @ApiProperty() @IsBoolean() listed!: boolean;
}
