import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ActiveOrganization } from '../../../auth/decorators/active-organization.decorator.js';
import { OrganizationRoles } from '../../../auth/decorators/organization-roles.decorator.js';
import { RequireActiveOrganization } from '../../../auth/decorators/require-active-organization.decorator.js';
import { OrgRole } from '../../../auth/types/auth-role.types.js';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import { ListWorkspaceDto } from '../../../common/dtos/workspace-query.request.dto.js';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { MemberActivityPageResponseDto } from '../dtos/member-activity.response.dto.js';
import {
  PatchOrganizationProfileDto,
  OrganizationProfileInputDto,
} from '../dtos/organization-profile.request.dto.js';
import { OrganizationProfileResponseDto } from '../dtos/organization-profile.response.dto.js';
import { MemberActivityService } from '../services/member-activity.service.js';
import { OrganizationProfileService } from '../services/organization-profile.service.js';

@RequireActiveOrganization()
@ApiTags('Organizations')
@ApiExtraModels(OrganizationProfileInputDto)
@Controller('api/organizations')
export class OrganizationsController {
  constructor(
    private readonly profiles: OrganizationProfileService,
    private readonly members: MemberActivityService,
  ) {}

  @Get('profile')
  @ApiOkResponse({ type: OrganizationProfileResponseDto })
  async profile(@ActiveOrganization() actor: OrganizationActor) {
    return this.profiles.get(actor.organizationId);
  }

  @Patch('profile')
  @OrganizationRoles(OrgRole.OWNER, OrgRole.ADMIN)
  @RateLimitMutation()
  @ApiOkResponse({ type: OrganizationProfileResponseDto })
  async updateProfile(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: PatchOrganizationProfileDto,
  ) {
    return this.profiles.update(actor.organizationId, input);
  }

  @Get('members/:id/activity')
  @ApiOkResponse({ type: MemberActivityPageResponseDto })
  async memberActivity(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Query() input: ListWorkspaceDto,
  ) {
    return this.members.activity(actor.organizationId, id, input);
  }
}
