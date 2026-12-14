import { PartialType, ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { Locale } from '../../../common/types/locale.types.js';
import {
  imageContentTypes,
  type ImageContentType,
} from '../../../storage/types/image-file.types.js';
import { IsImageContentType } from '../../../storage/validation/is-image-content-type.decorator.js';
import { DocumentLayout } from '../types/branding.types.js';

export class SaveBrandingDto {
  @ApiPropertyOptional({ enum: Object.values(DocumentLayout) })
  @ValidateIf((_, value) => value !== undefined)
  @IsIn(Object.values(DocumentLayout))
  document_layout?: DocumentLayout;

  @ValidateIf((_, value) => value !== undefined)
  @IsIn(Object.values(Locale))
  document_locale?: Locale;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(4000)
  default_terms?: string;
  @ApiProperty({ example: '#171717' })
  @Matches(/^#[0-9a-fA-F]{6}$/)
  primary_color!: string;

  @ApiProperty({ example: '#f5f5f5' })
  @Matches(/^#[0-9a-fA-F]{6}$/)
  accent_color!: string;

  @ApiProperty({ example: '#0a0a0a' })
  @Matches(/^#[0-9a-fA-F]{6}$/)
  text_color!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(2000)
  company_details!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(2000)
  footer_text!: string;

  @ApiPropertyOptional({
    format: 'uuid',
    nullable: true,
    description:
      'Omit to keep the logo; null removes it; a UUIDv7 claims a new upload.',
  })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @IsUUID('7')
  logo_upload_intent_id?: string | null;

  static toInput(input: Partial<SaveBrandingDto>) {
    return {
      documentLayout: input.document_layout,
      primaryColor: input.primary_color?.toLowerCase(),
      accentColor: input.accent_color?.toLowerCase(),
      textColor: input.text_color?.toLowerCase(),
      companyDetails: input.company_details?.trim(),
      footerText: input.footer_text?.trim(),
      ...(input.document_locale
        ? { documentLocale: input.document_locale }
        : {}),
      ...(input.default_terms !== undefined
        ? { defaultTerms: input.default_terms.trim() }
        : {}),
    };
  }
}

export class BrandingLogoUploadDto {
  @ApiProperty({ enum: imageContentTypes })
  @IsImageContentType()
  content_type!: ImageContentType;
}

export class PatchBrandingDto extends PartialType(SaveBrandingDto, {
  skipNullProperties: false,
}) {}
