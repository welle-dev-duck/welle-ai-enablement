import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';
export class PracticeInputDto {
  @ApiProperty({ type: 'integer' }) @IsInt() @Min(1) version!: number;
  @ApiProperty({ type: 'integer' }) @IsInt() @Min(0) choice!: number;
}
