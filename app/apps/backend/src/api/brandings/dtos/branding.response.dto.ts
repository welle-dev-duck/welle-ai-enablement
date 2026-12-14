import { ApiProperty } from '@nestjs/swagger';
import { DocumentLayout, type BrandingView } from '../types/branding.types.js';

export class BrandingResponseDto {
  @ApiProperty({ enum: Object.values(DocumentLayout) })
  document_layout!: DocumentLayout;
  @ApiProperty({ type: Number, nullable: true }) default_vat_rate!:
    number | null;
  @ApiProperty() document_locale!: string;
  @ApiProperty() default_terms!: string;
  @ApiProperty() primary_color!: string;
  @ApiProperty() accent_color!: string;
  @ApiProperty() text_color!: string;
  @ApiProperty() company_details!: string;
  @ApiProperty() footer_text!: string;
  @ApiProperty({ type: String, nullable: true }) logo_url!: string | null;
  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  logo_url_expires_at!: string | null;

  static toResponse(branding: BrandingView): BrandingResponseDto {
    return {
      document_layout: branding.documentLayout,
      document_locale: branding.documentLocale,
      default_terms: branding.defaultTerms,
      default_vat_rate: branding.defaultVatRate ?? null,
      primary_color: branding.primaryColor,
      accent_color: branding.accentColor,
      text_color: branding.textColor,
      company_details: branding.companyDetails,
      footer_text: branding.footerText,
      logo_url: branding.logoUrl,
      logo_url_expires_at: branding.logoUrlExpiresAt?.toISOString() ?? null,
    };
  }
}
