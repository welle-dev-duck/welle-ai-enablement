import {
  IntersectionType,
  OmitType,
  PartialType,
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { VersionDto } from '../../../common/dtos/version.request.dto.js';
import { DocumentLanguage } from '../../../common/types/document-language.types.js';
export class OrganizationProfileInputDto extends VersionDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @Matches(/\S/)
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;
  @IsString() @MinLength(2) @MaxLength(2) country!: string;
  @IsString() @MaxLength(500) address!: string;
  @IsString() @MaxLength(30) postalCode!: string;
  @IsString() @MaxLength(200) city!: string;
  @ApiProperty({
    oneOf: [
      { type: 'string', format: 'email', maxLength: 254 },
      { type: 'string', enum: [''] },
    ],
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @ValidateIf((_, v) => v !== '')
  @IsEmail()
  @MaxLength(254)
  email!: string;
  @IsString() @MaxLength(80) phone!: string;
  @IsIn(Object.values(DocumentLanguage)) preferredLanguage!: DocumentLanguage;
  @ApiProperty({ minimum: 0, maximum: 100, multipleOf: 0.01 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  defaultVatRate!: number;
}

export class PatchOrganizationProfileDto extends IntersectionType(
  VersionDto,
  PartialType(
    OmitType(OrganizationProfileInputDto, [
      'version',
      'defaultVatRate',
    ] as const),
    {
      skipNullProperties: false,
    },
  ),
) {
  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID('7')
  profileId?: string;

  @ApiPropertyOptional({
    minLength: 1,
    maxLength: 48,
    pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(48)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug?: string;

  @ApiPropertyOptional({
    type: Number,
    nullable: true,
    minimum: 0,
    maximum: 100,
    multipleOf: 0.01,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  defaultVatRate?: number | null;
}
