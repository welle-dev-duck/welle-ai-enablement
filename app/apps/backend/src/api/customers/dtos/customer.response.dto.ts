import { ApiProperty } from '@nestjs/swagger';
import type { PaginatedResponseDto } from '../../../common/dtos/paginated.response.dto.js';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
import type { CustomerRecord } from '../types/customer-record.types.js';
import type { CustomerType } from '../types/customer.types.js';
export class CustomerResponseDto {
  id!: string;
  organizationId!: string;
  name!: string;
  email!: string;
  phone!: string;
  address!: string;
  type!: CustomerType;
  vatId!: string;
  archived!: boolean;
  version!: number;

  static toResponse(row: CustomerRecord): CustomerResponseDto {
    return {
      id: row.id,
      organizationId: row.organizationId,
      name: row.name,
      email: row.email,
      phone: row.phone,
      address: row.address,
      type: row.type,
      vatId: row.vatId,
      archived: row.archived,
      version: row.version,
    };
  }
}
export class CustomerPageResponseDto {
  @ApiProperty({ type: [CustomerResponseDto] }) data!: CustomerResponseDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;

  static toResponse(
    page: PaginatedResponseDto<CustomerRecord>,
  ): CustomerPageResponseDto {
    return {
      pagination: page.pagination,
      data: page.data.map((row) => CustomerResponseDto.toResponse(row)),
    };
  }
}
