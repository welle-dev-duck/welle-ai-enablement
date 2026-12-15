import { CourseSummaryDto } from '../../catalog/dtos/course.response.dto.js';
import { ApiNoContentResponse } from '@nestjs/swagger';
import { Body, HttpCode } from '@nestjs/common';
import {
  PublicationDto,
  GrantDto,
  StaffAccessDto,
} from '../dtos/staff.request.dto.js';
import {
  Controller,
  Get,
  Param,
  Post,
  ParseUUIDPipe,
  UseGuards,
  Query,
  Header,
} from '@nestjs/common';
import { ApiOkResponse, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { PilotGuard } from '../../catalog/guards/pilot.guard.js';
import { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { LookupDto } from '../dtos/staff.request.dto.js';
import {
  SupportAccountDto,
  AuditPageDto,
  ReplacedDto,
  StaffDto,
} from '../dtos/staff.response.dto.js';
import { StaffService } from '../services/staff.service.js';
@Controller('api/courses/staff')
@UseGuards(PilotGuard)
@ApiTags('Staff')
export class StaffController {
  constructor(private readonly staff: StaffService) {}
  @Get()
  @ApiOkResponse({ type: StaffDto })
  @Header('Cache-Control', 'private, no-store')
  me(@Session() current: UserSession) {
    return this.staff.me(current.user.id);
  }

  @Get('lookup')
  @ApiOkResponse({ type: SupportAccountDto })
  @Header('Cache-Control', 'private, no-store')
  lookup(@Session() current: UserSession, @Query() query: LookupDto) {
    return this.staff.lookup(current.user.id, query);
  }

  @Get('catalog')
  @ApiOkResponse({ type: [CourseSummaryDto] })
  @Header('Cache-Control', 'private, no-store')
  offers(@Session() current: UserSession) {
    return this.staff.offers(current.user.id);
  }

  @Post('catalog')
  @RateLimitMutation()
  @HttpCode(204)
  @ApiNoContentResponse()
  publish(@Session() current: UserSession, @Body() input: PublicationDto) {
    return this.staff.publish(current.user.id, input);
  }

  @Get('audit')
  @ApiOkResponse({ type: AuditPageDto })
  @Header('Cache-Control', 'private, no-store')
  audit(
    @Session() current: UserSession,
    @Query() query: CursorPaginationRequestDto,
  ) {
    return this.staff.audit(current.user.id, query);
  }

  @Post('grant')
  @HttpCode(204)
  @RateLimitMutation()
  @ApiNoContentResponse()
  grant(@Session() current: UserSession, @Body() input: GrantDto) {
    return this.staff.grant(current.user.id, input);
  }

  @Post('access')
  @RateLimitMutation()
  @HttpCode(204)
  @ApiNoContentResponse()
  access(@Session() current: UserSession, @Body() input: StaffAccessDto) {
    return this.staff.access(current.user.id, input);
  }

  @Post('replace/:id')
  @RateLimitMutation()
  @ApiCreatedResponse({ type: ReplacedDto })
  @Header('Cache-Control', 'private, no-store')
  replace(
    @Session() current: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.staff.replace(current.user.id, id);
  }
}
