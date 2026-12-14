import { ApiProperty } from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../../../common/dtos/operation.response.dto.js';
import { DocumentLanguage } from '../../../common/types/document-language.types.js';
import {
  DecisionOutcome,
  PublicationState,
} from '../types/publication.types.js';
import { PresentationResponseDto } from './presentation.response.dto.js';
export class PublicationDecisionResponseDto {
  id!: string;
  @ApiProperty({ enum: Object.values(DecisionOutcome) })
  outcome!: DecisionOutcome;
  name!: string;
  @ApiProperty({ type: String, nullable: true }) reason!: string | null;
  decidedAt!: string;
}
export class PublicationResponseDto {
  id!: string;
  quoteId!: string;
  version!: number;
  url!: string;
  @ApiProperty({ enum: Object.values(PublicationState) })
  state!: PublicationState;
  createdAt!: string;
  @ApiProperty({ type: String, nullable: true }) expiresAt!: string | null;
  @ApiProperty({ type: PublicationDecisionResponseDto, nullable: true })
  decision!: PublicationDecisionResponseDto | null;
}
export class PublicOfferResponseDto {
  id!: string;
  version!: number;
  document!: PresentationResponseDto;
  @ApiProperty({ type: PublicationDecisionResponseDto, nullable: true })
  decision!: PublicationDecisionResponseDto | null;
}

export class PublicOfferUnavailableResponseDto extends ApiErrorResponseDto {
  @ApiProperty({ enum: Object.values(DocumentLanguage) })
  language!: DocumentLanguage;
}
