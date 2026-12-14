import { IsUUID, ValidateIf } from 'class-validator';
import { SaveBrandingDto } from '../../brandings/dtos/branding.request.dto.js';
export class BrandingPreviewDto extends SaveBrandingDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID('7')
  quoteId?: string;
}
