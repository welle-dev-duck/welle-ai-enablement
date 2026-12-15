import { OrderStatus } from '../types/order.types.js';
import { slugPattern } from '../../catalog/types/course.types.js';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsUUID,
  Matches,
  IsInt,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';
import { OmitType } from '@nestjs/swagger';

export class CheckoutDto {
  @ApiProperty({ pattern: slugPattern.source })
  @Matches(slugPattern)
  course!: string;
  @ApiProperty({ type: 'integer' }) @IsInt() @Min(1) catalogVersion!: number;
  @ApiProperty() @IsUUID('7') requestId!: string;
  @ApiPropertyOptional({
    enum: Object.values(OrderStatus),
    default: OrderStatus.COMPLETED,
  })
  @IsEnum(OrderStatus)
  outcome: OrderStatus = OrderStatus.COMPLETED;
}
export class TeamCheckoutDto extends CheckoutDto {
  @ApiProperty() @IsUUID('7') teamId!: string;
  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Min(1)
  @Max(100)
  quantity!: number;
  @ApiPropertyOptional({ format: 'uuid' })
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID('7')
  seatRequestId?: string;
}

export class RequestSeatsDto extends OmitType(TeamCheckoutDto, [
  'seatRequestId',
  'outcome',
] as const) {}
