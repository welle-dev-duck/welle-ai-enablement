import { OrderStatus } from '../types/order.types.js';
import { ApiProperty } from '@nestjs/swagger';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
export class OrderDto {
  @ApiProperty() id!: string;
  @ApiProperty({ format: 'uuid' }) requestId!: string;
  @ApiProperty({ type: String, nullable: true }) buyerEmail!: string | null;
  @ApiProperty({ type: String, nullable: true }) teamName!: string | null;
  @ApiProperty({ type: String, nullable: true }) courseTitle!: string | null;
  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  fulfillmentId!: string | null;
  @ApiProperty({ enum: Object.values(OrderStatus) }) status!: OrderStatus;
  @ApiProperty() total!: number;
  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  personalWorkspaceId!: string | null;
  @ApiProperty() course!: string;
  @ApiProperty() quantity!: number;
  @ApiProperty() unitPrice!: number;
  @ApiProperty() currency!: string;
  @ApiProperty() createdAt!: Date;
}

export class SeatRequestDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() course!: string;
  @ApiProperty() quantity!: number;
  @ApiProperty() createdAt!: Date;
}

export class SeatRequestsPageDto {
  @ApiProperty({ type: [SeatRequestDto] }) data!: SeatRequestDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}

export class TeamOrdersPageDto {
  @ApiProperty({ type: [OrderDto] }) data!: OrderDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
