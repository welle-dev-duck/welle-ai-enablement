import { ApiProperty, ApiPropertyOptional, PickType } from '@nestjs/swagger';
import type { DocumentLanguage } from '../../../common/types/document-language.types.js';
import type { PaginatedResponseDto } from '../../../common/dtos/paginated.response.dto.js';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
import { ProjectReferenceResponseDto } from '../../projects/dtos/project.response.dto.js';
import { BasisEvidenceResponseDto } from '../../quotes/dtos/basis.response.dto.js';
import type { QuoteView } from '../types/quote-record.types.js';
import { QuoteStatus } from '../types/quote.types.js';
import {
  findBasisComparison,
  snapshotBasisPosition,
} from '../utils/basis-position.js';
import { lineResponse } from '../utils/line-response.js';
import { quoteTotals } from '../utils/quote-totals.js';
import { QuoteLineDto } from './quote.request.dto.js';
export class RecipientResponseDto {
  name!: string;
  email!: string;
  address!: string;
  phone!: string;
  vatId!: string;
}
export class QuoteBasisPositionResponseDto extends PickType(QuoteLineDto, [
  'description',
  'specification',
  'quantity',
  'unit',
  'unitPrice',
  'vatRate',
] as const) {
  lineId!: string;
  basisTitle!: string;
}
export class QuoteResponseDto {
  id!: string;
  organizationId!: string;
  title!: string;
  description!: string;
  site!: string;
  notes!: string;
  language!: DocumentLanguage;
  status!: QuoteStatus;
  @ApiProperty({ type: String, nullable: true }) projectId!: string | null;
  @ApiProperty({ type: String, nullable: true, format: 'uuid' })
  customerId!: string | null;
  @ApiPropertyOptional({
    type: ProjectReferenceResponseDto,
    nullable: true,
    description: 'Associated project context, included on reads.',
  })
  project?: ProjectReferenceResponseDto | null;
  @ApiProperty({ type: RecipientResponseDto, nullable: true })
  recipient!: RecipientResponseDto | null;
  @ApiProperty({ type: [QuoteLineDto] }) lines!: QuoteLineDto[];
  @ApiPropertyOptional({ type: [QuoteBasisPositionResponseDto] })
  basisPositions?: QuoteBasisPositionResponseDto[];
  @ApiProperty({ type: BasisEvidenceResponseDto, nullable: true })
  basis!: BasisEvidenceResponseDto | null;
  reviewed!: boolean;
  version!: number;
  @ApiProperty({ type: String, nullable: true }) activePublicationId!:
    string | null;
  net!: number;
  tax!: number;
  gross!: number;
  complete!: boolean;
  createdAt!: string;
  updatedAt!: string;

  static toResponse(row: QuoteView): QuoteResponseDto {
    const basisPositions = row.lines.flatMap((line) => {
      if (line.basisPosition)
        return [{ lineId: line.id, ...line.basisPosition }];
      if (!row.basis) return [];
      const candidates = row.basis.lines.filter(
        (source) =>
          (line.previousQuantity === undefined ||
            source.quantity === line.previousQuantity) &&
          (line.previousUnitPrice === undefined ||
            source.unitPrice === line.previousUnitPrice),
      );
      const match = findBasisComparison(candidates, line.description);
      return match
        ? [
            {
              lineId: line.id,
              ...snapshotBasisPosition(row.basis.title, match),
            },
          ]
        : [];
    });
    return {
      id: row.id,
      organizationId: row.organizationId,
      title: row.title,
      description: row.description,
      site: row.site,
      notes: row.notes,
      language: row.language,
      status: row.status,
      projectId: row.projectId,
      customerId: row.customerId,
      ...(row.project === undefined
        ? {}
        : {
            project: row.project
              ? {
                  id: row.project.id,
                  name: row.project.name,
                  archived: row.project.archived,
                }
              : null,
          }),
      recipient: row.recipient,
      lines: row.lines.map(lineResponse),
      ...(basisPositions.length ? { basisPositions } : {}),
      basis: row.basis
        ? { ...row.basis, lines: row.basis.lines.map(lineResponse) }
        : null,
      reviewed: row.reviewed,
      version: row.version,
      activePublicationId: row.activePublicationId,
      ...quoteTotals(row.lines),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
export class QuotePageResponseDto {
  @ApiProperty({ type: [QuoteResponseDto] })
  data!: QuoteResponseDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;

  static toResponse(
    page: PaginatedResponseDto<QuoteView>,
  ): QuotePageResponseDto {
    return {
      pagination: page.pagination,
      data: page.data.map((row) => QuoteResponseDto.toResponse(row)),
    };
  }
}
export class DeleteQuoteResponseDto {
  id!: string;
  shareLinkCount!: number;
}

export class QuoteMonthCountResponseDto {
  @ApiProperty({ example: '2026-12' }) month!: string;
  count!: number;
}

export class QuoteStageCountResponseDto {
  @ApiProperty({ enum: Object.values(QuoteStatus) }) status!: QuoteStatus;
  count!: number;
}

export class QuoteDashboardResponseDto {
  @ApiProperty({ type: [QuoteMonthCountResponseDto] })
  months!: QuoteMonthCountResponseDto[];
  @ApiProperty({ type: [QuoteStageCountResponseDto] })
  stages!: QuoteStageCountResponseDto[];
}
