import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Patch,
  Query,
} from '@nestjs/common';
import {
  ApiExtraModels,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ActiveOrganization } from '../../../auth/decorators/active-organization.decorator.js';
import { RequireActiveOrganization } from '../../../auth/decorators/require-active-organization.decorator.js';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import { BulkSelectionDto } from '../../../common/dtos/bulk.request.dto.js';
import { BulkMutationResponseDto } from '../../../common/dtos/bulk.response.dto.js';
import { VersionDto } from '../../../common/dtos/version.request.dto.js';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { CaptureIntentResponseDto } from '../dtos/capture.response.dto.js';
import {
  CreateQuoteDto,
  MoveQuoteDto,
  PrepareQuoteDto,
  SaveOfferAssociationDto,
  QuoteQueryDto,
  SaveQuoteDto,
  UpdateRecipientDto,
  PatchQuoteDto,
  PatchRecipientDto,
} from '../dtos/quote.request.dto.js';
import {
  DeleteQuoteResponseDto,
  QuoteDashboardResponseDto,
  QuotePageResponseDto,
  QuoteResponseDto,
} from '../dtos/quote.response.dto.js';

import { QuotesService } from '../services/quotes.service.js';
import { QuoteCommandsService } from '../services/quote-commands.service.js';

@RequireActiveOrganization()
@ApiTags('Quotes')
@ApiExtraModels(SaveQuoteDto, UpdateRecipientDto)
@Controller('api/quotes')
export class QuotesController {
  constructor(
    private readonly quotes: QuotesService,
    private readonly commands: QuoteCommandsService,
  ) {}

  @Post('bulk-delete')
  @HttpCode(200)
  @RateLimitMutation()
  @ApiOkResponse({ type: BulkMutationResponseDto })
  async bulkDelete(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: BulkSelectionDto,
  ) {
    return this.quotes.bulkDelete(actor, input);
  }

  @Delete(':id')
  @RateLimitMutation()
  @ApiOkResponse({ type: DeleteQuoteResponseDto })
  async delete(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: VersionDto,
  ) {
    return this.quotes.delete(actor, id, input.version);
  }

  @Get()
  @ApiOkResponse({ type: QuotePageResponseDto })
  async list(
    @ActiveOrganization() actor: OrganizationActor,
    @Query() input: QuoteQueryDto,
  ) {
    return QuotePageResponseDto.toResponse(
      await this.quotes.list(actor.organizationId, input),
    );
  }

  @Get('dashboard')
  @ApiOkResponse({ type: QuoteDashboardResponseDto })
  dashboard(@ActiveOrganization() actor: OrganizationActor) {
    return this.quotes.dashboard(actor.organizationId);
  }

  @Get('capture-intent')
  @ApiOkResponse({ type: CaptureIntentResponseDto })
  @Header('Cache-Control', 'private, no-store')
  async captureIntent(@ActiveOrganization() actor: OrganizationActor) {
    return this.quotes.captureIntent(actor);
  }

  @Get(':id')
  @ApiOkResponse({ type: QuoteResponseDto })
  async get(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
  ) {
    return QuoteResponseDto.toResponse(
      await this.quotes.get(actor.organizationId, id),
    );
  }

  @Post()
  @RateLimitMutation()
  @ApiCreatedResponse({ type: QuoteResponseDto })
  async create(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: CreateQuoteDto,
  ) {
    return QuoteResponseDto.toResponse(await this.quotes.create(actor, input));
  }

  @Post(':id/lines')
  @RateLimitMutation()
  @ApiCreatedResponse({ type: QuoteResponseDto })
  async addLine(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: VersionDto,
  ) {
    return QuoteResponseDto.toResponse(
      await this.quotes.addLine(actor, id, input.version),
    );
  }

  @Patch(':id')
  @RateLimitMutation()
  @ApiOkResponse({ type: QuoteResponseDto })
  async save(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: PatchQuoteDto,
  ) {
    const { version, ...patch } = input;
    const result = await this.commands.edit(actor, id, version, patch);
    if (!result.ok) throw new BadRequestException(result.reason);
    return QuoteResponseDto.toResponse(result.quote);
  }

  @Post(':id/prepare')
  @RateLimitMutation()
  @ApiCreatedResponse({ type: QuoteResponseDto })
  async prepare(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: PrepareQuoteDto,
  ) {
    return QuoteResponseDto.toResponse(
      await this.quotes.prepare(actor, id, input),
    );
  }

  @Patch(':id/prepare')
  @RateLimitMutation()
  @ApiOkResponse({ type: QuoteResponseDto })
  async saveOfferAssociation(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: SaveOfferAssociationDto,
  ) {
    return QuoteResponseDto.toResponse(
      await this.quotes.prepare(actor, id, input, true),
    );
  }

  @Post(':id/move')
  @RateLimitMutation()
  @ApiCreatedResponse({ type: QuoteResponseDto })
  async move(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: MoveQuoteDto,
  ) {
    return QuoteResponseDto.toResponse(
      await this.commands.move(actor, id, input),
    );
  }

  @Patch(':id/project')
  @RateLimitMutation()
  @ApiOkResponse({ type: QuoteResponseDto })
  async reassignProject(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: MoveQuoteDto,
  ) {
    return QuoteResponseDto.toResponse(
      await this.commands.move(actor, id, input),
    );
  }

  @Post(':id/duplicate')
  @RateLimitMutation()
  @ApiCreatedResponse({ type: QuoteResponseDto })
  async duplicate(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: MoveQuoteDto,
  ) {
    return QuoteResponseDto.toResponse(
      await this.quotes.duplicate(actor, id, input),
    );
  }

  @Patch(':id/recipient')
  @RateLimitMutation()
  @ApiOkResponse({ type: QuoteResponseDto })
  async recipient(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: PatchRecipientDto,
  ) {
    return QuoteResponseDto.toResponse(
      await this.commands.changeRecipient(actor, id, input),
    );
  }
}
