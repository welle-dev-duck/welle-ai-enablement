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
import {
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { ActiveOrganization } from '../decorators/active-organization.decorator.js';
import { RequireActiveOrganization } from '../decorators/require-active-organization.decorator.js';
import { OrganizationRoles } from '../decorators/organization-roles.decorator.js';
import { OrgRole } from '../types/auth-role.types.js';
import type { OrganizationActor } from '../types/organization-actor.types.js';
import { RateLimitMutation } from '../../rate-limit/decorators/rate-limit.decorator.js';
import { PilotGuard } from '../../api/catalog/guards/pilot.guard.js';

import { JoinCodeDto, JoinPageDto } from '../dtos/join.response.dto.js';
import {
  JoinQueryDto,
  JoinInputDto,
  JoinDecisionDto,
} from '../dtos/join.request.dto.js';
import { JoinService } from '../services/join.service.js';
@Controller('api/courses/joins')
@UseGuards(PilotGuard)
@ApiTags('Membership')
export class JoinController {
  constructor(private readonly joins: JoinService) {}
  @Get()
  @ApiOkResponse({ type: JoinPageDto })
  mine(@Session() session: UserSession, @Query() query: JoinQueryDto) {
    return this.joins.list({ userId: session.user.id }, query);
  }
  @Get('team')
  @RequireActiveOrganization()
  @OrganizationRoles(OrgRole.OWNER, OrgRole.ADMIN)
  @ApiOkResponse({ type: JoinPageDto })
  team(
    @ActiveOrganization() actor: OrganizationActor,
    @Query() query: JoinQueryDto,
  ) {
    return this.joins.list({ teamId: actor.organizationId }, query);
  }
  @Post('code')
  @RequireActiveOrganization()
  @OrganizationRoles(OrgRole.OWNER, OrgRole.ADMIN)
  @RateLimitMutation()
  @ApiCreatedResponse({ type: JoinCodeDto })
  code(@ActiveOrganization() actor: OrganizationActor) {
    return this.joins.code(actor);
  }
  @Post()
  @RateLimitMutation()
  @HttpCode(204)
  @ApiNoContentResponse()
  apply(@Session() session: UserSession, @Body() input: JoinInputDto) {
    return this.joins.apply(session.user.id, input.code);
  }
  @Post(':id')
  @RequireActiveOrganization()
  @OrganizationRoles(OrgRole.OWNER, OrgRole.ADMIN)
  @RateLimitMutation()
  @HttpCode(204)
  @ApiNoContentResponse()
  decide(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: JoinDecisionDto,
  ) {
    return this.joins.decide(actor, id, input.approve);
  }
}
