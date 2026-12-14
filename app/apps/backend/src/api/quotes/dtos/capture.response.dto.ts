import { ApiProperty } from '@nestjs/swagger';
import { DocumentLanguage } from '../../../common/types/document-language.types.js';

export class CaptureIntentResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  credential!: string;
  @ApiProperty({ enum: Object.values(DocumentLanguage) })
  language!: DocumentLanguage;
}
