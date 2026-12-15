import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, Length, IsString } from 'class-validator';
export class TransferDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') teamId!: string;
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') memberId!: string;
}
export class CloseTeamDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID('7') teamId!: string;
  @ApiProperty() @IsString() @Length(1, 100) name!: string;
}
