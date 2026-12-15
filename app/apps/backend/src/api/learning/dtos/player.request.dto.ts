import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID,
  ValidateIf,
  IsBoolean,
  IsInt,
  Min,
  Max,
  IsNumber,
  IsString,
  MaxLength,
} from 'class-validator';

export class PlayerQueryDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID('7')
  lesson?: string;
}

export class SaveReadingDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') lesson!: string;
  @ApiProperty({ type: 'integer' }) @IsInt() @Min(0) position!: number;
  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  complete?: boolean;
}

export class SavePlaybackDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') lesson!: string;
  @ApiProperty() @IsString() @MaxLength(64) voice!: string;
  @ApiProperty() @IsNumber() @Min(0.8) @Max(2) rate!: number;
  @ApiProperty({ type: 'integer' }) @IsInt() @Min(0) offset!: number;
}
