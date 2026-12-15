import { IsEnum, IsUUID, ValidateIf } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ReportStatus } from '../types/report.types.js';
import { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
export class ReportQueryDto extends CursorPaginationRequestDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @ValidateIf((_, v) => v !== undefined)
  @IsUUID('7')
  expectedTeam?: string;
  @ApiPropertyOptional({ format: 'uuid' })
  @ValidateIf((_, v) => v !== undefined)
  @IsUUID('7')
  course?: string;
  @ApiPropertyOptional({ enum: Object.values(ReportStatus) })
  @ValidateIf((_, v) => v !== undefined)
  @IsEnum(ReportStatus)
  status?: ReportStatus;
}
