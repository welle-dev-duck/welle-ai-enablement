import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, Min, IsString, MaxLength, IsUUID } from 'class-validator';
import { studyKinds, type StudyKind } from '../types/study.types.js';
export class StudyLocationDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') course!: string;
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') lesson!: string;
}
export class StudyTargetDto extends StudyLocationDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') id!: string;
}
export class WriteStudyDto {
  @ApiProperty({ enum: [...studyKinds] }) @IsIn(studyKinds) kind!: StudyKind;
  @ApiProperty({ type: 'integer' }) @IsInt() @Min(0) position!: number;
  @ApiProperty() @IsString() @MaxLength(10000) text!: string;
}
