import { RecipientInputDto } from './recipient.request.dto.js';
import {
  IntersectionType,
  OmitType,
  PartialType,
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsNumber,
  IsObject,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { VersionDto } from '../../../common/dtos/version.request.dto.js';
import { DocumentLanguage } from '../../../common/types/document-language.types.js';
import { CustomerInputDto } from '../../customers/dtos/customer.request.dto.js';
import { ProjectQueryDto } from '../../projects/dtos/project.request.dto.js';
import { QuoteStatus } from '../types/quote.types.js';
export class QuoteQueryDto extends ProjectQueryDto {
  @ApiPropertyOptional({ enum: Object.values(QuoteStatus) })
  @ValidateIf((_, value) => value !== undefined)
  @IsIn(Object.values(QuoteStatus))
  stage?: QuoteStatus;
  @ApiPropertyOptional({ format: 'uuid' })
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID('7')
  projectId?: string;
}
export class CreateQuoteDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID('7')
  captureId?: string;
  @ApiPropertyOptional({ pattern: '^[a-f0-9]{64}$' })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Matches(/^[a-f0-9]{64}$/)
  captureCredential?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(200)
  title?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(20000)
  description?: string;
}
export class QuoteLineDto {
  @IsUUID('7') id!: string;
  @IsString() @MaxLength(2000) description!: string;
  @IsString() @MaxLength(2000) specification!: string;
  @ApiProperty({ type: Number, nullable: true })
  @ValidateIf((_, v) => v !== null)
  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(0)
  @Max(10000000)
  quantity!: number | null;
  @IsString() @MaxLength(40) unit!: string;
  @ApiProperty({ type: Number, nullable: true })
  @ValidateIf((_, v) => v !== null)
  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(0)
  @Max(10000000)
  unitPrice!: number | null;
  @ApiProperty({ minimum: 0, maximum: 100, multipleOf: 0.01 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  vatRate!: number;
  @IsBoolean() confirmed!: boolean;
  @IsString() @MaxLength(2000) internalNotes!: string;
  @ApiPropertyOptional({ type: Number, nullable: true })
  @ValidateIf((_, v) => v !== undefined && v !== null)
  @IsNumber()
  previousQuantity?: number | null;
  @ApiPropertyOptional({ type: Number, nullable: true })
  @ValidateIf((_, v) => v !== undefined && v !== null)
  @IsNumber()
  previousUnitPrice?: number | null;
}
export class SaveQuoteDto extends VersionDto {
  @ApiPropertyOptional({ type: RecipientInputDto, nullable: true })
  @ValidateIf((_, v) => v !== undefined && v !== null)
  @ValidateNested()
  @Type(() => RecipientInputDto)
  recipient?: RecipientInputDto | null;

  @IsString() @MaxLength(200) title!: string;
  @IsString() @MaxLength(20000) description!: string;
  @IsString() @MaxLength(2000) site!: string;
  @IsString() @MaxLength(5000) notes!: string;
  @IsIn(Object.values(DocumentLanguage)) language!: DocumentLanguage;
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => QuoteLineDto)
  lines!: QuoteLineDto[];
  @IsBoolean() reviewed!: boolean;
}
export class PrepareQuoteDto extends VersionDto {
  @ApiPropertyOptional({ type: String, nullable: true })
  @ValidateIf((_, v) => v !== undefined && v !== null)
  @IsUUID('7')
  projectId?: string | null;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  newProjectName?: string;
}
export class MoveQuoteDto extends VersionDto {
  @IsUUID('7') projectId!: string;
}
export class SaveOfferAssociationDto extends PrepareQuoteDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(2000)
  newProjectSite?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID('7')
  customerId?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => CustomerInputDto)
  newCustomer?: CustomerInputDto;
}
export class UpdateRecipientDto extends VersionDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @Matches(/\S/)
  name!: string;
  @ApiProperty({
    oneOf: [
      { type: 'string', format: 'email', maxLength: 254 },
      { type: 'string', enum: [''] },
    ],
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @ValidateIf((_, value) => value !== '')
  @IsEmail()
  @MaxLength(254)
  email!: string;
  @IsString() @MaxLength(2000) address!: string;
  @IsString() @MaxLength(80) phone!: string;
  @IsString() @MaxLength(80) vatId!: string;
}

export class PatchQuoteDto extends IntersectionType(
  VersionDto,
  PartialType(OmitType(SaveQuoteDto, ['version'] as const), {
    skipNullProperties: false,
  }),
) {}
export class PatchRecipientDto extends IntersectionType(
  VersionDto,
  PartialType(OmitType(UpdateRecipientDto, ['version'] as const), {
    skipNullProperties: false,
  }),
) {}
