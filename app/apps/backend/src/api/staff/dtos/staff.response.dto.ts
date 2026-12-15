import { ApiProperty } from '@nestjs/swagger';
import { StaffRole } from '../types/staff.types.js';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
export class StaffDto {
  @ApiProperty({ enum: Object.values(StaffRole) }) role!: StaffRole;
}
export class ReplacedDto {
  @ApiProperty({ format: 'uuid' }) link!: string;
}
export class AuditDto {
  @ApiProperty() actor!: string;
  @ApiProperty() target!: string;
  @ApiProperty() action!: string;
  @ApiProperty() outcome!: string;
  @ApiProperty() createdAt!: Date;
  @ApiProperty({ format: 'uuid' }) id!: string;
}
export class AuditPageDto {
  @ApiProperty({ type: [AuditDto] }) data!: AuditDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
export class SupportTeamDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() role!: string;
}
export class SupportClaimDto {
  @ApiProperty({ type: String, nullable: true }) orderId!: string | null;
  @ApiProperty() course!: string;
  @ApiProperty() claimedAt!: Date;
}
export class SupportOrderDto {
  @ApiProperty() id!: string;
  @ApiProperty() course!: string;
  @ApiProperty({ type: String, nullable: true }) team!: string | null;
  @ApiProperty({ type: Number, nullable: true }) remaining!: number | null;
  @ApiProperty() disabled!: boolean;
  @ApiProperty() quantity!: number;
  @ApiProperty() status!: string;
  @ApiProperty() total!: number;
  @ApiProperty() createdAt!: Date;
}
export class SupportOrdersDto {
  @ApiProperty({ type: [SupportOrderDto] }) data!: SupportOrderDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
export class SupportAccountDto {
  @ApiProperty() id!: string;
  @ApiProperty() email!: string;
  @ApiProperty() suspended!: boolean;
  @ApiProperty({ type: String, nullable: true }) role!: string | null;
  @ApiProperty({ type: [SupportTeamDto] }) teams!: SupportTeamDto[];
  @ApiProperty({ type: [SupportClaimDto] }) claims!: SupportClaimDto[];
  @ApiProperty({ type: SupportOrdersDto }) orders!: SupportOrdersDto;
}
