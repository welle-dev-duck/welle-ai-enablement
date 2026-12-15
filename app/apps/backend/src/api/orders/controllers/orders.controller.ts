import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { ActiveOrganization } from '../../../auth/decorators/active-organization.decorator.js';
import { RequireActiveOrganization } from '../../../auth/decorators/require-active-organization.decorator.js';
import { OrganizationRoles } from '../../../auth/decorators/organization-roles.decorator.js';
import { OrgRole } from '../../../auth/types/auth-role.types.js';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { PilotGuard } from '../../catalog/guards/pilot.guard.js';
import { CheckoutDto, TeamCheckoutDto } from '../dtos/checkout.request.dto.js';
import { OrderDto } from '../dtos/order.response.dto.js';
import { OrdersService } from '../services/orders.service.js';

@Controller('api/courses/orders')
@UseGuards(PilotGuard)
@ApiTags('Courses')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  @ApiOkResponse({ type: [OrderDto] })
  list(@Session() session: UserSession) {
    return this.orders.list(session.user.id);
  }

  @Post('personal')
  @HttpCode(204)
  @RateLimitMutation()
  @ApiNoContentResponse()
  personal(@Session() session: UserSession, @Body() input: CheckoutDto) {
    return this.orders.simulate(session.user.id, input);
  }

  @Post('team')
  @HttpCode(204)
  @RateLimitMutation()
  @RequireActiveOrganization()
  @OrganizationRoles(OrgRole.OWNER)
  @ApiNoContentResponse()
  team(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: TeamCheckoutDto,
  ) {
    if (input.teamId !== actor.organizationId) throw new ConflictException();
    return this.orders.simulate(
      actor.userId,
      input,
      actor.organizationId,
      input.quantity,
    );
  }
}
