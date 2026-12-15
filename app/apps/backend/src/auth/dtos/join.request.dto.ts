import { CursorPaginationRequestDto } from '../../common/dtos/cursor-pagination.request.dto.js';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID, IsBoolean } from 'class-validator';
export class JoinInputDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') code!: string;
}
export class JoinDecisionDto {
  @ApiProperty() @IsBoolean() approve!: boolean;
}
export class JoinQueryDto extends CursorPaginationRequestDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('7')
  request?: string;
}
