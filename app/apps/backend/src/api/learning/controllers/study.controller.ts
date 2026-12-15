import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { PilotGuard } from '../../catalog/guards/pilot.guard.js';
import { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import {
  StudyLocationDto,
  StudyTargetDto,
  WriteStudyDto,
} from '../dtos/study.request.dto.js';
import { StudyPageDto, StudyEntryDto } from '../dtos/study.response.dto.js';
import { StudyService } from '../services/study.service.js';
@Controller('api/courses/:course/study/:lesson')
@ApiTags('Learning')
@UseGuards(PilotGuard)
export class StudyController {
  constructor(private readonly study: StudyService) {}
  @Get()
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({ type: StudyPageDto })
  list(
    @Session() session: UserSession,
    @Param() location: StudyLocationDto,
    @Query() query: CursorPaginationRequestDto,
  ) {
    return this.study.list(session.user.id, location, query);
  }
  @Get(':id')
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({ type: StudyEntryDto })
  read(@Session() session: UserSession, @Param() target: StudyTargetDto) {
    return this.study.read(session.user.id, target);
  }
  @Post()
  @RateLimitMutation()
  @ApiCreatedResponse({ type: StudyEntryDto })
  create(
    @Session() session: UserSession,
    @Param() location: StudyLocationDto,
    @Body() data: WriteStudyDto,
  ) {
    return this.study.write(session.user.id, location, data);
  }
  @Put(':id')
  @RateLimitMutation()
  @ApiOkResponse({ type: StudyEntryDto })
  update(
    @Session() session: UserSession,
    @Param() target: StudyTargetDto,
    @Body() data: WriteStudyDto,
  ) {
    return this.study.write(session.user.id, target, data, target.id);
  }
  @Delete(':id')
  @HttpCode(204)
  @RateLimitMutation()
  @ApiNoContentResponse()
  delete(@Session() session: UserSession, @Param() target: StudyTargetDto) {
    return this.study.delete(session.user.id, target);
  }
}
