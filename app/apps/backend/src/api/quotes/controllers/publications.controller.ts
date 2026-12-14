import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ActiveOrganization } from '../../../auth/decorators/active-organization.decorator.js';
import { RequireActiveOrganization } from '../../../auth/decorators/require-active-organization.decorator.js';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import { VersionDto } from '../../../common/dtos/version.request.dto.js';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { PublishQuoteDto } from '../dtos/publication.request.dto.js';
import { PublicationResponseDto } from '../dtos/publication.response.dto.js';
import { PublicationsService } from '../services/publications.service.js';

@RequireActiveOrganization()
@ApiTags('Offer publications')
@Controller('api/quotes/:id/publications')
export class PublicationsController {
  constructor(private readonly publications: PublicationsService) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({ type: [PublicationResponseDto] })
  list(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
  ) {
    return this.publications.list(actor.organizationId, id);
  }

  @Post()
  @Header('Cache-Control', 'private, no-store')
  @RateLimitMutation()
  @ApiCreatedResponse({ type: PublicationResponseDto })
  publish(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: PublishQuoteDto,
  ) {
    return this.publications.publish(actor, id, input);
  }

  @Post(':publicationId/revoke')
  @Header('Cache-Control', 'private, no-store')
  @RateLimitMutation()
  @ApiCreatedResponse({ type: PublicationResponseDto })
  revoke(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Param('publicationId', new ParseUUIDPipe({ version: '7' }))
    publicationId: string,
    @Body() input: VersionDto,
  ) {
    return this.publications.revoke(actor, id, publicationId, input.version);
  }
}
