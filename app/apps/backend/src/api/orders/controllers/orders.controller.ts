import {
  Body,
  Param,
  ParseUUIDPipe,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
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
import { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import {
  CheckoutDto,
  TeamCheckoutDto,
  RequestSeatsDto,
} from '../dtos/checkout.request.dto.js';
import {
  OrderDto,
  SeatRequestsPageDto,
  TeamOrdersPageDto,
} from '../dtos/order.response.dto.js';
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

  @Get('history')
  @ApiOkResponse({ type: TeamOrdersPageDto })
  historyForBuyer(
    @Session() session: UserSession,
    @Query() query: CursorPaginationRequestDto,
  ) {
    return this.orders.history({ buyer: session.user.id }, query);
  }
  @Get('receipt/:requestId')
  @ApiOkResponse({ type: OrderDto })
  receipt(
    @Session() session: UserSession,
    @Param('requestId', ParseUUIDPipe) requestId: string,
  ) {
    return this.orders.receipt(session.user.id, requestId);
  }
  @Post('personal')
  @HttpCode(204)
  @RateLimitMutation()
  @ApiNoContentResponse()
  personal(@Session() session: UserSession, @Body() input: CheckoutDto) {
    return this.orders.simulate(session.user, input);
  }

  @Get('team')
  @RequireActiveOrganization()
  @OrganizationRoles(OrgRole.OWNER)
  @ApiOkResponse({ type: TeamOrdersPageDto })
  history(
    @ActiveOrganization() actor: OrganizationActor,
    @Query() query: CursorPaginationRequestDto,
  ) {
    return this.orders.history({ teamId: actor.organizationId }, query);
  }

  @Get('requests')
  @RequireActiveOrganization()
  @OrganizationRoles(OrgRole.OWNER, OrgRole.ADMIN)
  @ApiOkResponse({ type: SeatRequestsPageDto })
  pending(
    @ActiveOrganization() actor: OrganizationActor,
    @Query() query: CursorPaginationRequestDto,
  ) {
    return this.orders.pending(actor.organizationId, query);
  }

  @Post('requests')
  @HttpCode(204)
  @RequireActiveOrganization()
  @OrganizationRoles(OrgRole.ADMIN)
  @RateLimitMutation()
  @ApiNoContentResponse()
  requestSeats(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: RequestSeatsDto,
  ) {
    return this.orders.requestSeats(actor, input);
  }

  @Post('team')
  @HttpCode(204)
  @RateLimitMutation()
  @RequireActiveOrganization()
  @OrganizationRoles(OrgRole.OWNER)
  @ApiNoContentResponse()
  team(
    @Session() session: UserSession,
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: TeamCheckoutDto,
  ) {
    return this.orders.simulate(session.user, input, {
      actor,
      sessionId: session.session.id,
    });
  }
}
