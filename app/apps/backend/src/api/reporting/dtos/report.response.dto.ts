import { ApiProperty } from '@nestjs/swagger';
import { ReportStatus } from '../types/report.types.js';
import { CursorPaginationMetadataResponseDto } from '../../../common/dtos/cursor-pagination-metadata.response.dto.js';
export class ReportRowDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() email!: string;
  @ApiProperty() course!: string;
  @ApiProperty() progress!: number;
  @ApiProperty({ enum: Object.values(ReportStatus) }) status!: ReportStatus;
  @ApiProperty({ type: Date, nullable: true }) lastActivity!: Date | null;
  @ApiProperty({ type: Date, nullable: true }) completedAt!: Date | null;
}
export class SeatTotalsDto {
  @ApiProperty() purchased!: number;
  @ApiProperty() claimed!: number;
  @ApiProperty() remaining!: number;
}
export class ReportPageDto {
  @ApiProperty({ type: SeatTotalsDto }) seats!: SeatTotalsDto;
  @ApiProperty({ type: [ReportRowDto] }) data!: ReportRowDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
