import { ApiProperty } from '@nestjs/swagger';
import { Matches } from 'class-validator';
export class MaterialQueryDto {
  @ApiProperty() @Matches(/^\d{13}$/) expires!: string;
  @ApiProperty() @Matches(/^[a-zA-Z0-9_-]{1,128}$/) signature!: string;
}
