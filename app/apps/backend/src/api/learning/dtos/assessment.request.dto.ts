import { ApiProperty } from '@nestjs/swagger';
import {
  IsUUID,
  IsInt,
  Min,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
export class AssessmentInputDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') requestId!: string;
  @ApiProperty({ type: 'integer' }) @IsInt() @Min(1) version!: number;
  @ApiProperty({ type: [Number] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(500)
  @IsInt({ each: true })
  @Min(0, { each: true })
  answers!: number[];
}
