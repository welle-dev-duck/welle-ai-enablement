import { ApiProperty } from '@nestjs/swagger';

export class UploadTargetResponseDto {
  @ApiProperty({ format: 'date-time' })
  expires_at!: Date;

  @ApiProperty({ additionalProperties: { type: 'string' }, type: 'object' })
  headers!: Record<string, string>;

  @ApiProperty({ enum: ['PUT'] })
  method!: 'PUT';

  @ApiProperty({ format: 'uuid' })
  upload_intent_id!: string;

  @ApiProperty({ format: 'uri' })
  url!: string;
}
