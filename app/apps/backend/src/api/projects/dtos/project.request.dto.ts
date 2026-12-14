import { PartialType, ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsArray,
  ArrayMaxSize,
  ArrayUnique,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { ListWorkspaceDto } from '../../../common/dtos/workspace-query.request.dto.js';
export class ProjectAuditQueryDto extends ListWorkspaceDto {
  @ValidateIf((_, v) => v !== undefined) @IsUUID('7') projectId?: string;
}
export class ProjectQueryDto extends ListWorkspaceDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID('7')
  customerId?: string;
}
export class ProjectInputDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(2000)
  site?: string;
  @ApiPropertyOptional({ type: [String] })
  @ValidateIf((_, v) => v !== undefined)
  @IsArray()
  @ArrayMaxSize(100)
  @ArrayUnique()
  @IsUUID('7', { each: true })
  customerIds?: string[];
}
export class UpdateProjectDto extends PartialType(ProjectInputDto, {
  skipNullProperties: false,
}) {
  @ApiProperty({ type: 'integer', minimum: 1 })
  @IsInt()
  @Min(1)
  version!: number;
}
