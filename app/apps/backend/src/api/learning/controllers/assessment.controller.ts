import { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import {
  Body,
  Controller,
  Get,
  Query,
  Header,
  Param,
  Post,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { PilotGuard } from '../../catalog/guards/pilot.guard.js';
import { AssessmentInputDto } from '../dtos/assessment.request.dto.js';
import {
  AssessmentHistoryDto,
  AssessmentResultDto,
} from '../dtos/assessment.response.dto.js';
import { AssessmentService } from '../services/assessment.service.js';
@Controller('api/courses/:course/assessments/:task')
@ApiTags('Learning')
@UseGuards(PilotGuard)
export class AssessmentController {
  constructor(private readonly assessment: AssessmentService) {}
  @Post()
  @RateLimitMutation()
  @ApiCreatedResponse({ type: AssessmentResultDto })
  submit(
    @Session() session: UserSession,
    @Param('course', ParseUUIDPipe) course: string,
    @Param('task', ParseUUIDPipe) task: string,
    @Body() data: AssessmentInputDto,
  ) {
    return this.assessment.submit(
      session.user.id,
      session.user.name,
      course,
      task,
      data,
    );
  }
  @Get()
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({ type: AssessmentHistoryDto })
  history(
    @Session() session: UserSession,
    @Param('course', ParseUUIDPipe) course: string,
    @Param('task', ParseUUIDPipe) task: string,
    @Query() query: CursorPaginationRequestDto,
  ) {
    return this.assessment.history(session.user.id, course, task, query);
  }
}
