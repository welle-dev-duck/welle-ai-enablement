import { Controller, Get, Header, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOkResponse } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { PilotGuard } from '../../catalog/guards/pilot.guard.js';
import { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { InboxDto } from '../dtos/notice.response.dto.js';
import { NoticesService } from '../services/notices.service.js';
@Controller('api/courses/notices')
@UseGuards(PilotGuard)
@ApiTags('Notices')
export class NoticesController {
  constructor(private readonly notices: NoticesService) {}
  @Get()
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({ type: InboxDto })
  inbox(
    @Session() session: UserSession,
    @Query() query: CursorPaginationRequestDto,
  ) {
    return this.notices.inbox(session.user.id, query);
  }
}
