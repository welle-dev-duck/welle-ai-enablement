import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { VersionDto } from '../../../common/dtos/version.request.dto.js';
import { DecisionOutcome } from '../types/publication.types.js';
export class PublishQuoteDto extends VersionDto {
  @ApiPropertyOptional({ type: String, format: 'date-time', nullable: true })
  @ValidateIf((_, v) => v !== undefined && v !== null)
  @IsDateString()
  @IsString()
  @MaxLength(30)
  expiresAt?: string | null;
}
export class PublicDecisionDto {
  @IsIn(Object.values(DecisionOutcome)) outcome!: DecisionOutcome;
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(1000)
  reason?: string;
}
export class PublicationCredentialDto {
  @IsString() @Matches(/^[a-f0-9]{64}$/) credential!: string;
}
