import { ApiProperty } from '@nestjs/swagger';
import { ApiErrorCode } from '../types/api-error.types.js';
export class OperationResponseDto {
  @ApiProperty({ enum: [true] }) ok!: true;
}
export class ApiErrorResponseDto {
  @ApiProperty({ required: false, enum: ApiErrorCode }) code?: ApiErrorCode;
  @ApiProperty() statusCode!: number;
  @ApiProperty({
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
  })
  message!: string | string[];
  @ApiProperty({ required: false }) error?: string;
}
