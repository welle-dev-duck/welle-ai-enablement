import { IsEmail, IsString, MaxLength, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class RecipientInputDto {
  @IsString() @MaxLength(200) name!: string;
  @ApiProperty({
    oneOf: [
      { type: 'string', format: 'email', maxLength: 254 },
      { type: 'string', enum: [''] },
    ],
  })
  @ValidateIf((_, v) => v !== '')
  @IsEmail()
  @MaxLength(254)
  email!: string;
  @IsString() @MaxLength(2000) address!: string;
  @IsString() @MaxLength(80) phone!: string;
  @IsString() @MaxLength(80) vatId!: string;
}
