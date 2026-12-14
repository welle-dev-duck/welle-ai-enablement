import { ApiProperty } from '@nestjs/swagger';
import { QuoteLineDto } from '../../quotes/dtos/quote.request.dto.js';
export class BasisEvidenceResponseDto {
  id!: string;
  title!: string;
  version!: number;
  @ApiProperty({ type: [QuoteLineDto] }) lines!: QuoteLineDto[];
}
