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
import { ListWorkspaceDto } from '../../../common/dtos/workspace-query.request.dto.js';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import {
  CustomerInputDto,
  UpdateCustomerDto,
} from '../dtos/customer.request.dto.js';
import {
  CustomerPageResponseDto,
  CustomerResponseDto,
} from '../dtos/customer.response.dto.js';
import { CustomersService } from '../services/customers.service.js';

@RequireActiveOrganization()
@ApiTags('Customers')
@Controller('api/customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Post('bulk-delete')
  @HttpCode(200)
  @RateLimitMutation()
  @ApiOkResponse({ type: BulkMutationResponseDto })
  async bulkDelete(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: BulkSelectionDto,
  ) {
    return this.customers.bulkDelete(actor.organizationId, input);
  }

  @Patch('bulk-archive')
  @RateLimitMutation()
  @ApiOkResponse({ type: BulkMutationResponseDto })
  async bulkArchive(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: BulkArchiveDto,
  ) {
    return this.customers.bulkArchive(actor.organizationId, input);
  }

  @Get() @ApiOkResponse({ type: CustomerPageResponseDto }) async list(
    @ActiveOrganization() actor: OrganizationActor,
    @Query() input: ListWorkspaceDto,
  ) {
    return CustomerPageResponseDto.toResponse(
      await this.customers.list(actor.organizationId, input),
    );
  }

  @Get(':id') @ApiOkResponse({ type: CustomerResponseDto }) async get(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
  ) {
    return CustomerResponseDto.toResponse(
      await this.customers.get(actor.organizationId, id),
    );
  }

  @Post()
  @RateLimitMutation()
  @ApiCreatedResponse({ type: CustomerResponseDto })
  async create(
    @ActiveOrganization() actor: OrganizationActor,
    @Body() input: CustomerInputDto,
  ) {
    return CustomerResponseDto.toResponse(
      await this.customers.create(actor.organizationId, input),
    );
  }

  @Patch(':id')
  @RateLimitMutation()
  @ApiOkResponse({ type: CustomerResponseDto })
  async update(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: UpdateCustomerDto,
  ) {
    return CustomerResponseDto.toResponse(
      await this.customers.update(actor.organizationId, id, input),
    );
  }

  @Patch(':id/archive')
  @RateLimitMutation()
  @ApiOkResponse({ type: CustomerResponseDto })
  async archive(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: ArchiveDto,
  ) {
    return CustomerResponseDto.toResponse(
      await this.customers.archive(actor.organizationId, id, input),
    );
  }

  @Delete(':id') @RateLimitMutation() async delete(
    @ActiveOrganization() actor: OrganizationActor,
    @Param('id', new ParseUUIDPipe({ version: '7' })) id: string,
    @Body() input: VersionDto,
  ) {
    return this.customers.delete(actor.organizationId, id, input.version);
  }
}
