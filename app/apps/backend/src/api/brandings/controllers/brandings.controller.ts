import { Body, Controller, Get, Post, Patch } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiCreatedResponse,
  ApiDefaultResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ActiveOrganization } from '../../../auth/decorators/active-organization.decorator.js';
import { OrganizationRoles } from '../../../auth/decorators/organization-roles.decorator.js';
import { RequireActiveOrganization } from '../../../auth/decorators/require-active-organization.decorator.js';
import { OrgRole } from '../../../auth/types/auth-role.types.js';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import { ApiErrorResponseDto } from '../../../common/dtos/operation.response.dto.js';
import {
  RateLimitMutation,
  RateLimitUploadTarget,
} from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { UploadTargetResponseDto } from '../../../storage/dtos/upload-target.response.dto.js';
import {
  BrandingLogoUploadDto,
  SaveBrandingDto,
  PatchBrandingDto,
} from '../dtos/branding.request.dto.js';
import { BrandingResponseDto } from '../dtos/branding.response.dto.js';
import { BrandingsService } from '../services/brandings.service.js';

@RequireActiveOrganization()
@ApiTags('Brandings')
@ApiDefaultResponse({
  type: ApiErrorResponseDto,
  description: 'Request rejected or service unavailable.',
})
@ApiExtraModels(SaveBrandingDto)
@Controller('api/brandings')
export class BrandingsController {
  constructor(private readonly brandings: BrandingsService) {}

  @Get()
  @ApiOkResponse({ type: BrandingResponseDto })
  async get(@ActiveOrganization() actor: OrganizationActor) {
    return BrandingResponseDto.toResponse(
      await this.brandings.view(actor.organizationId),
    );
  }

  @Patch()
  @OrganizationRoles(OrgRole.OWNER, OrgRole.ADMIN)
  @RateLimitMutation()
  @ApiOkResponse({ type: BrandingResponseDto })
  async save(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: PatchBrandingDto,
  ) {
    return BrandingResponseDto.toResponse(
      await this.brandings.save(actor.organizationId, input),
    );
  }

  @Post('logo/upload-url')
  @OrganizationRoles(OrgRole.OWNER, OrgRole.ADMIN)
  @RateLimitUploadTarget()
  @ApiCreatedResponse({ type: UploadTargetResponseDto })
  uploadLogo(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: BrandingLogoUploadDto,
  ) {
    return this.brandings.uploadLogo(actor.organizationId, input.content_type);
  }
}
