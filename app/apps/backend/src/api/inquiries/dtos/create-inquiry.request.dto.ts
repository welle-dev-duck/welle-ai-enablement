import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsString, Matches, MaxLength } from 'class-validator';
import { InquiryPages, type InquiryPage } from '../types/inquiry.types.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateInquiryDto {
  @ApiProperty({ enum: [...InquiryPages] })
  @IsIn(InquiryPages)
  page!: InquiryPage;

  @Transform(trim)
  @IsString()
  @Matches(/\S/)
  @MaxLength(160)
  program!: string;

  @Transform(trim)
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @Transform(trim)
  @IsString()
  @MaxLength(850)
  task!: string;
}
