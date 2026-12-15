import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
export class CheckResultDto {
  @ApiProperty() label!: string;
  @ApiProperty() passed!: boolean;
}
export class PracticeResultDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ type: 'integer' }) choice!: number;
  @ApiProperty() answer!: string;
  @ApiProperty() solution!: string;
  @ApiProperty({ type: [CheckResultDto] }) tests!: CheckResultDto[];
  @ApiProperty() passed!: boolean;
}
export class PracticeDto {
  @ApiPropertyOptional({ enum: ['sequence', 'spec'] }) mode?:
    'sequence' | 'spec';
  @ApiProperty({ type: 'integer' }) version!: number;
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ type: [String] }) options!: string[];
  @ApiPropertyOptional({ type: PracticeResultDto }) latest?: PracticeResultDto;
}
