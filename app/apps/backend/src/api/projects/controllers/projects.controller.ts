import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ActiveOrganization } from '../../../auth/decorators/active-organization.decorator.js';
import { RequireActiveOrganization } from '../../../auth/decorators/require-active-organization.decorator.js';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import {
  BulkArchiveDto,
  BulkSelectionDto,
} from '../../../common/dtos/bulk.request.dto.js';
import { BulkMutationResponseDto } from '../../../common/dtos/bulk.response.dto.js';
import {
  ArchiveDto,
  VersionDto,
} from '../../../common/dtos/version.request.dto.js';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import {
  ProjectAuditQueryDto,
  ProjectInputDto,
  ProjectQueryDto,
  UpdateProjectDto,
} from '../dtos/project.request.dto.js';
import {
  ProjectAuditPageResponseDto,
  ProjectPageResponseDto,
  ProjectResponseDto,
  ProjectStatisticsResponseDto,
} from '../dtos/project.response.dto.js';
import { ProjectsService } from '../services/projects.service.js';

@RequireActiveOrganization()
@ApiTags('Projects')
@Controller('api/projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Post('bulk-delete')
  @HttpCode(200)
  @RateLimitMutation()
  @ApiOkResponse({ type: BulkMutationResponseDto })
  async bulkDelete(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: BulkSelectionDto,
  ) {
    return this.projects.bulkDelete(actor, input);
  }

  @Patch('bulk-archive')
  @RateLimitMutation()
  @ApiOkResponse({ type: BulkMutationResponseDto })
  async bulkArchive(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: BulkArchiveDto,
  ) {
    return this.projects.bulkArchive(actor, input);
  }

  @Get() @ApiOkResponse({ type: ProjectPageResponseDto }) async list(
    @ActiveOrganization() actor: OrganizationActor,
    @Query() input: ProjectQueryDto,
  ) {
    return ProjectPageResponseDto.toResponse(
      await this.projects.list(actor.organizationId, input),
    );
  }

  @Get('statistics')
  @ApiOkResponse({ type: ProjectStatisticsResponseDto })
  async statistics(@ActiveOrganization() actor: OrganizationActor) {
    return this.projects.statistics(actor.organizationId);
  }

  @Get('audit')
  @ApiOkResponse({ type: ProjectAuditPageResponseDto })
  async audit(
    @ActiveOrganization() actor: OrganizationActor,
    @Query() input: ProjectAuditQueryDto,
  ) {
    return this.projects.history(actor.organizationId, input, input.projectId);
  }

  @Get(':id') @ApiOkResponse({ type: ProjectResponseDto }) async get(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
  ) {
    return ProjectResponseDto.toResponse(
      await this.projects.get(actor.organizationId, id),
    );
  }

  @Post()
  @RateLimitMutation()
  @ApiCreatedResponse({ type: ProjectResponseDto })
  async create(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: ProjectInputDto,
  ) {
    return ProjectResponseDto.toResponse(
      await this.projects.create(actor, input),
    );
  }

  @Patch(':id')
  @RateLimitMutation()
  @ApiOkResponse({ type: ProjectResponseDto })
  async update(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: UpdateProjectDto,
  ) {
    return ProjectResponseDto.toResponse(
      await this.projects.update(actor, id, input),
    );
  }

  @Patch(':id/archive')
  @RateLimitMutation()
  @ApiOkResponse({ type: ProjectResponseDto })
  async archive(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: ArchiveDto,
  ) {
    return ProjectResponseDto.toResponse(
      await this.projects.archive(actor, id, input),
    );
  }

  @Delete(':id') @RateLimitMutation() async delete(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: VersionDto,
  ) {
    return this.projects.delete(actor, id, input.version);
  }
}
