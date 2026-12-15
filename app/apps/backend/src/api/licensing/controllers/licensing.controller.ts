import { CourseSummaryDto } from '../../catalog/dtos/course.response.dto.js';
import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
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
import { PilotLessonDto } from '../../catalog/dtos/course.response.dto.js';
import {
  ClaimPreviewDto,
  LibraryEntryDto,
  CourseAccessDto,
  BatchDto,
} from '../dtos/claim.response.dto.js';
import { ClaimDto } from '../dtos/claim.request.dto.js';
import { LicensingService } from '../services/licensing.service.js';

@Controller('api/courses')
@ApiTags('Courses')
@UseGuards(PilotGuard)
export class LicensingController {
  constructor(private readonly licensing: LicensingService) {}

  @Get('library/offers') @ApiOkResponse({ type: [CourseSummaryDto] }) offers(
    @Session() session: UserSession,
  ) {
    return this.licensing.offers(session.user.id);
  }
  @Get('library')
  @ApiOkResponse({ type: [LibraryEntryDto] })
  library(@Session() session: UserSession) {
    return this.licensing.library(session.user.id);
  }

  @Get(':course/lesson')
  @ApiOkResponse({ type: PilotLessonDto })
  lesson(@Session() session: UserSession, @Param('course') course: string) {
    return this.licensing.lesson(session.user.id, course);
  }

  @Get('claims/:link')
  @ApiOkResponse({ type: ClaimPreviewDto })
  preview(
    @Session() session: UserSession,
    @Param('link', ParseUUIDPipe) link: string,
  ) {
    return this.licensing.preview(session.user.id, link);
  }

  @Post('claims/:link')
  @HttpCode(200)
  @RateLimitMutation()
  @ApiOkResponse({ type: CourseAccessDto })
  claim(
    @Session() session: UserSession,
    @Param('link', ParseUUIDPipe) link: string,
    @Body() input: ClaimDto,
  ) {
    return this.licensing.claim(session.user.id, link, input.account);
  }
}

@Controller('api/courses/batches')
@ApiTags('Courses')
@UseGuards(PilotGuard)
@RequireActiveOrganization()
@OrganizationRoles(OrgRole.OWNER, OrgRole.ADMIN)
export class BatchesController {
  constructor(private readonly licensing: LicensingService) {}

  @Get()
  @ApiOkResponse({ type: [BatchDto] })
  list(@ActiveOrganization() actor: OrganizationActor) {
    return this.licensing.list(actor.organizationId);
  }

  @Post(':link/disable')
  @HttpCode(204)
  @RateLimitMutation()
  @ApiNoContentResponse()
  disable(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('link', ParseUUIDPipe) link: string,
  ) {
    return this.licensing.change(actor.organizationId, link, true);
  }

  @Post(':link/replace')
  @HttpCode(204)
  @RateLimitMutation()
  @ApiNoContentResponse()
  replace(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('link', ParseUUIDPipe) link: string,
  ) {
    return this.licensing.change(actor.organizationId, link, false);
  }
}
