import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { ActiveOrganization } from '../decorators/active-organization.decorator.js';
import { RequireActiveOrganization } from '../decorators/require-active-organization.decorator.js';
import { OrganizationRoles } from '../decorators/organization-roles.decorator.js';
import { OrgRole } from '../types/auth-role.types.js';
import type { OrganizationActor } from '../types/organization-actor.types.js';
import { RateLimitMutation } from '../../rate-limit/decorators/rate-limit.decorator.js';
import { PilotGuard } from '../../api/catalog/guards/pilot.guard.js';

import { MembershipService } from '../services/membership.service.js';
import { TransferDto, CloseTeamDto } from '../dtos/ownership.request.dto.js';
@Controller('api/courses/ownership')
@ApiTags('Membership')
@UseGuards(PilotGuard)
@RequireActiveOrganization()
@OrganizationRoles(OrgRole.OWNER)
export class OwnershipController {
  constructor(private readonly service: MembershipService) {}
  @Post('transfer')
  @HttpCode(204)
  @RateLimitMutation()
  @ApiNoContentResponse()
  transfer(
    @ActiveOrganization() actor: OrganizationActor,
    @Session() current: UserSession,
    @Body() input: TransferDto,
  ) {
    return this.service.transfer(actor, current.session.id, input);
  }
  @Post('close')
  @HttpCode(204)
  @RateLimitMutation()
  @ApiNoContentResponse()
  close(
    @ActiveOrganization() actor: OrganizationActor,
    @Session() current: UserSession,
    @Body() input: CloseTeamDto,
  ) {
    return this.service.close(actor, current.session.id, input);
  }
}
