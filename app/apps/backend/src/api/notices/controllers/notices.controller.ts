import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOkResponse, ApiNoContentResponse } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { PilotGuard } from '../../catalog/guards/pilot.guard.js';
import { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { ReadNoticesDto } from '../dtos/read-notices.request.dto.js';
import { InboxDto, NoticeStatusDto } from '../dtos/notice.response.dto.js';
import { NoticesService } from '../services/notices.service.js';
@Controller('api/courses/notices')
@UseGuards(PilotGuard)
@ApiTags('Notices')
export class NoticesController {
  constructor(private readonly notices: NoticesService) {}

  @Get('status')
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({ type: NoticeStatusDto })
  status(@Session() session: UserSession) {
    return this.notices.status(session.user.id);
  }

  @Post('read')
  @HttpCode(204)
  @ApiNoContentResponse()
  markRead(@Session() session: UserSession, @Body() input: ReadNoticesDto) {
    return this.notices.markRead(session.user.id, input.ids);
  }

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
