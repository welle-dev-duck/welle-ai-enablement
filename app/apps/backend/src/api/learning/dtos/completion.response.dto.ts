import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
export class CompletionDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ type: 'integer' }) version!: number;
  @ApiProperty({ format: 'date-time' }) completedAt!: string;
}
export class RequirementDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() satisfied!: boolean;
  @ApiProperty() exercise!: boolean;
  @ApiPropertyOptional({ type: 'integer' }) threshold?: number;
}
export class RequirementsDto {
  @ApiProperty({ type: [RequirementDto] }) requirements!: RequirementDto[];
  @ApiProperty({ type: CompletionDto, nullable: true })
  completion!: CompletionDto | null;
  @ApiProperty({ type: 'integer' }) version!: number;
}
