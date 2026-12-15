import {
  Body,
  Controller,
  Get,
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
import { PracticeInputDto } from '../dtos/practice.request.dto.js';
import { PracticeResultDto } from '../dtos/practice.response.dto.js';
import { PracticeService } from '../services/practice.service.js';
@Controller('api/courses/:course/practice/:task')
@ApiTags('Learning')
@UseGuards(PilotGuard)
export class PracticeController {
  constructor(private readonly practice: PracticeService) {}
  @Post()
  @RateLimitMutation()
  @ApiCreatedResponse({ type: PracticeResultDto })
  submit(
    @Session() session: UserSession,
    @Param('course', ParseUUIDPipe) course: string,
    @Param('task', ParseUUIDPipe) task: string,
    @Body() data: PracticeInputDto,
  ) {
    return this.practice.submit(
      session.user.id,
      session.user.name,
      course,
      task,
      data.choice,
      data.version,
    );
  }
  @Get(':id')
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({ type: PracticeResultDto })
  read(
    @Session() session: UserSession,
    @Param('course', ParseUUIDPipe) course: string,
    @Param('task', ParseUUIDPipe) task: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.practice.read(session.user.id, course, task, id);
  }
}
