import { Header, Controller, Get, UseGuards, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { ActiveOrganization } from '../../../auth/decorators/active-organization.decorator.js';
import { RequireActiveOrganization } from '../../../auth/decorators/require-active-organization.decorator.js';
import { OrganizationRoles } from '../../../auth/decorators/organization-roles.decorator.js';
import { OrgRole } from '../../../auth/types/auth-role.types.js';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import { PilotGuard } from '../../catalog/guards/pilot.guard.js';
import { ReportQueryDto } from '../dtos/report.request.dto.js';
import { ReportPageDto } from '../dtos/report.response.dto.js';
import { ReportingService } from '../services/reporting.service.js';
@Controller('api/courses/reports')
@ApiTags('Team reporting')
@UseGuards(PilotGuard)
@RequireActiveOrganization()
@OrganizationRoles(OrgRole.OWNER, OrgRole.ADMIN)
export class ReportingController {
  constructor(private readonly reports: ReportingService) {}
  @Get('csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="welle-csapat.csv"')
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({
    content: { 'text/csv': { schema: { type: 'string', format: 'binary' } } },
  })
  download(
    @ActiveOrganization() actor: OrganizationActor,
    @Session() current: UserSession,
    @Query() query: ReportQueryDto,
  ) {
    return this.reports.download(actor, current.session.id, query);
  }
  @Get()
  @ApiOkResponse({ type: ReportPageDto })
  list(
    @ActiveOrganization() actor: OrganizationActor,
    @Session() current: UserSession,
    @Query() query: ReportQueryDto,
  ) {
    return this.reports.list(actor, current.session.id, query);
  }
}
