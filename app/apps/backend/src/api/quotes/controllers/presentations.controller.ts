import {
Body,
Controller,
Get,
Header,
Param,
ParseUUIDPipe,
Post,
StreamableFile,
} from '@nestjs/common';
import { ApiOkResponse,ApiResponse,ApiTags } from '@nestjs/swagger';
import { ActiveOrganization } from '../../../auth/decorators/active-organization.decorator.js';
import { RequireActiveOrganization } from '../../../auth/decorators/require-active-organization.decorator.js';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { BrandingPreviewDto } from '../dtos/presentation.request.dto.js';
import { PresentationResponseDto } from '../dtos/presentation.response.dto.js';
import { OfferPdfService } from '../services/offer-pdf.service.js';
import { PresentationsService } from '../services/presentations.service.js';

@RequireActiveOrganization()
@ApiTags('Offer presentation')
@Controller('api')
export class PresentationsController {
  constructor(
    private readonly presentations: PresentationsService,
    private readonly pdf: OfferPdfService,
  ) {}

  @Get('quotes/:id/presentation')
  @ApiOkResponse({ type: PresentationResponseDto })
  @Header('Cache-Control', 'no-store')
  async get(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
  ): Promise<PresentationResponseDto> {
    return this.presentations.get(
      actor.organizationId,
      id,
    );
  }

  @Get('quotes/:id/document-preview')
  @ApiResponse({
    status: 200,
    content: {
      'application/pdf': { schema: { type: 'string', format: 'binary' } },
    },
  })
  @Header('Cache-Control', 'no-store')
  async preview(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
  ) {
    return new StreamableFile(
      await this.pdf.render(
        await this.presentations.get(
          actor.organizationId,
          id,
        ),
      ),
      {
        type: 'application/pdf',
        disposition: 'inline; filename="offer-preview.pdf"',
      },
    );
  }

  @Post('brandings/document-preview')
  @RateLimitMutation()
  @ApiResponse({
    status: 201,
    content: {
      'application/pdf': { schema: { type: 'string', format: 'binary' } },
    },
  })
  @Header('Cache-Control', 'no-store')
  async branding(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: BrandingPreviewDto,
  ) {
    return new StreamableFile(
      await this.pdf.render(
        await this.presentations.preview(
          actor.organizationId,
          input,
        ),
      ),
      {
        type: 'application/pdf',
        disposition: 'inline; filename="branding-preview.pdf"',
      },
    );
  }
}
