import { ApiProperty } from '@nestjs/swagger';
import { DocumentLanguage } from '../../../common/types/document-language.types.js';
import { DocumentLayout } from '../../brandings/types/branding.types.js';
import { RecipientResponseDto } from './quote.response.dto.js';
export class CommercialLineResponseDto {
  description!: string;
  specification!: string;
  @ApiProperty({ type: Number, nullable: true }) quantity!: number | null;
  unit!: string;
  @ApiProperty({ type: Number, nullable: true }) unitPrice!: number | null;
  vatRate!: number;
}
export class BusinessContactResponseDto {
  name!: string;
  address!: string;
  postalCode!: string;
  city!: string;
  country!: string;
  email!: string;
  phone!: string;
}
export class DocumentBrandingResponseDto {
  @ApiProperty({ enum: Object.values(DocumentLayout) })
  layout!: DocumentLayout;
  primaryColor!: string;
  accentColor!: string;
  textColor!: string;
  footer!: string;
  terms!: string;
  companyDetails!: string;
}
export class PresentationResponseDto {
  title!: string;
  reference!: string;
  @ApiProperty({ enum: Object.values(DocumentLanguage) })
  language!: DocumentLanguage;
  recipient!: RecipientResponseDto;
  @ApiProperty({ type: [CommercialLineResponseDto] })
  lines!: CommercialLineResponseDto[];
  net!: number;
  tax!: number;
  gross!: number;
  business!: BusinessContactResponseDto;
  branding!: DocumentBrandingResponseDto;
  site!: string;
  issuedAt!: string;
  @ApiProperty({ type: String, nullable: true }) validUntil!: string | null;
  @ApiProperty({ type: String, nullable: true }) logoDataUrl!: string | null;
  draft!: boolean;
}
