import { JoinStatus } from '../types/join.types.js';
import { ApiProperty } from '@nestjs/swagger';
import { CursorPaginationMetadataResponseDto } from '../../common/dtos/cursor-pagination-metadata.response.dto.js';
export class JoinCodeDto {
  @ApiProperty({ format: 'uuid' }) code!: string;
}
export class JoinDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() team!: string;
  @ApiProperty() email!: string;
  @ApiProperty({ enum: Object.values(JoinStatus) }) status!: JoinStatus;
  @ApiProperty() createdAt!: Date;
}
export class JoinPageDto {
  @ApiProperty({ type: [JoinDto] }) data!: JoinDto[];
  @ApiProperty({ type: CursorPaginationMetadataResponseDto })
  pagination!: CursorPaginationMetadataResponseDto;
}
