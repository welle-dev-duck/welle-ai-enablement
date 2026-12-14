import { ApiProperty } from '@nestjs/swagger';
import type { PaginatedResponseDto } from '../../../common/dtos/paginated.response.dto.js';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
import { CustomerResponseDto } from '../../customers/dtos/customer.response.dto.js';
import type {
  AuditActorKind,
  ProjectAuditAction,
} from '../types/project-audit.types.js';
import type { ProjectView } from '../types/project-record.types.js';
export class ProjectResponseDto {
  id!: string;
  organizationId!: string;
  name!: string;
  site!: string;
  @ApiProperty({ type: [CustomerResponseDto] })
  customers!: CustomerResponseDto[];
  archived!: boolean;
  version!: number;
  quoteCount!: number;

  static toResponse(row: ProjectView): ProjectResponseDto {
    return {
      id: row.id,
      organizationId: row.organizationId,
      name: row.name,
      site: row.site,
      customers: row.customers.map((customer) =>
        CustomerResponseDto.toResponse(customer),
      ),
      archived: row.archived,
      version: row.version,
      quoteCount: row.quoteCount,
    };
  }
}
export class ProjectPageResponseDto {
  @ApiProperty({ type: [ProjectResponseDto] }) data!: ProjectResponseDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;

  static toResponse(
    page: PaginatedResponseDto<ProjectView>,
  ): ProjectPageResponseDto {
    return {
      pagination: page.pagination,
      data: page.data.map((row) => ProjectResponseDto.toResponse(row)),
    };
  }
}
export class ProjectReferenceResponseDto {
  id!: string;
  name!: string;
  archived!: boolean;
}
export class ProjectStatisticsResponseDto {
  quotesCreated!: number;
  quotesDeleted!: number;
  quotesPublished!: number;
  projectsDeleted!: number;
}
export class ProjectAuditResponseDto {
  id!: string;
  organizationId!: string;
  @ApiProperty({ type: String, nullable: true }) userId!: string | null;
  @ApiProperty({ type: String, nullable: true }) projectId!: string | null;
  @ApiProperty({ type: String, nullable: true }) quoteId!: string | null;
  actorKind!: AuditActorKind;
  action!: ProjectAuditAction;
  createdAt!: string;
}
export class ProjectAuditPageResponseDto {
  @ApiProperty({ type: [ProjectAuditResponseDto] })
  data!: ProjectAuditResponseDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
