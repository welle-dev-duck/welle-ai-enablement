import { ApiProperty } from '@nestjs/swagger';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
export class CertificateVerificationDto {
  @ApiProperty() name!: string;
  @ApiProperty() course!: string;
  @ApiProperty({ format: 'date' }) date!: string;
  @ApiProperty() valid!: boolean;
}
export class CertificateDto extends CertificateVerificationDto {
  @ApiProperty() ready!: boolean;
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ type: 'integer' }) version!: number;
}
export class CertificatePageDto {
  @ApiProperty({ type: [CertificateDto] }) data!: CertificateDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
