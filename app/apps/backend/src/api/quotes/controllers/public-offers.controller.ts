import {
  Body,
  Controller,
  Get,
  Header,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  StreamableFile,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiGoneResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { PublicDecisionDto } from '../dtos/publication.request.dto.js';
import {
  PublicationDecisionResponseDto,
  PublicOfferResponseDto,
  PublicOfferUnavailableResponseDto,
} from '../dtos/publication.response.dto.js';
import { PublicationsService } from '../services/publications.service.js';

const credentialHeader = 'x-offer-credential';

@AllowAnonymous()
@ApiTags('Public offers')
@ApiHeader({ name: credentialHeader, required: true })
@ApiGoneResponse({ type: PublicOfferUnavailableResponseDto })
@Controller('api/public/offers')
export class PublicOffersController {
  constructor(private readonly publications: PublicationsService) {}

  @Get(':id')
  @ApiOperation({ security: [] })
  @ApiOkResponse({ type: PublicOfferResponseDto })
  @Header('Cache-Control', 'private, no-store')
  @Header('Referrer-Policy', 'no-referrer')
  view(
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Headers(credentialHeader) credential?: string,
  ) {
    return this.publications.view(id, credential);
  }

  @Post(':id/decision')
  @ApiOperation({ security: [] })
  @RateLimitMutation()
  @ApiCreatedResponse({ type: PublicationDecisionResponseDto })
  @Header('Cache-Control', 'private, no-store')
  @Header('Referrer-Policy', 'no-referrer')
  decide(
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Headers(credentialHeader) credential: string | undefined,
    @Body() input: PublicDecisionDto,
  ) {
    return this.publications.decide(id, credential, input);
  }

  @Get(':id/pdf')
  @ApiOperation({ security: [] })
  @ApiOkResponse({
    content: {
      'application/pdf': { schema: { type: 'string', format: 'binary' } },
    },
  })
  @Header('Cache-Control', 'private, no-store')
  @Header('Referrer-Policy', 'no-referrer')
  @Header('X-Content-Type-Options', 'nosniff')
  async pdf(
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Headers(credentialHeader) credential?: string,
  ) {
    return new StreamableFile(
      await this.publications.download(id, credential),
      {
        type: 'application/pdf',
        disposition: `attachment; filename="offer-${id}.pdf"`,
      },
    );
  }
}
