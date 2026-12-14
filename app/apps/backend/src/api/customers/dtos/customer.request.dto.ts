import { PartialType, ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsInt,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { CustomerType } from '../types/customer.types.js';
export class CustomerInputDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;
  @ApiPropertyOptional({
    oneOf: [
      { type: 'string', format: 'email', maxLength: 254 },
      { type: 'string', enum: [''] },
    ],
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @ValidateIf((_, v) => v !== undefined && v !== '')
  @IsEmail()
  @MaxLength(254)
  email?: string;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(80)
  phone?: string;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(2000)
  address?: string;
  @ValidateIf((_, v) => v !== undefined)
  @IsIn(Object.values(CustomerType))
  type?: CustomerType;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(80)
  vatId?: string;
}
export class UpdateCustomerDto extends PartialType(CustomerInputDto, {
  skipNullProperties: false,
}) {
  @ApiProperty({ type: 'integer', minimum: 1 })
  @IsInt()
  @Min(1)
  version!: number;
}
