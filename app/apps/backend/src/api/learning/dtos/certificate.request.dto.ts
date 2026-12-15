import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsOptional } from 'class-validator';
import { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
export class CertificateQueryDto extends CursorPaginationRequestDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsUUID('7')
  @IsOptional()
  credential?: string;
}
