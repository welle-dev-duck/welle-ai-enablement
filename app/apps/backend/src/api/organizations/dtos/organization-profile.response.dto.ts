import type { DocumentLanguage } from '../../../common/types/document-language.types.js';
import { ApiProperty } from '@nestjs/swagger';
export class OrganizationProfileResponseDto {
  id!: string;
  organizationId!: string;
  name!: string;
  slug!: string;
  country!: string;
  address!: string;
  postalCode!: string;
  city!: string;
  email!: string;
  phone!: string;
  preferredLanguage!: DocumentLanguage;
  defaultVatRate!: number;
  @ApiProperty({ type: Number, nullable: true })
  configuredVatRate!: number | null;
  version!: number;
}
