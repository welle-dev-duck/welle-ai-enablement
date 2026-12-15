import { ApiResponse, ApiHeader } from '@nestjs/swagger';
import type { Response } from 'express';
import { MaterialQueryDto } from '../dtos/material.request.dto.js';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import {
  Body,
  Put,
  Header,
  Headers,
  Res,
  StreamableFile,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { PilotGuard } from '../../catalog/guards/pilot.guard.js';
import {
  PlaybackDto,
  PlayerDto,
  ReadingDto,
  CourseProgressDto,
} from '../dtos/player.response.dto.js';
import {
  PlayerQueryDto,
  SavePlaybackDto,
  SaveReadingDto,
} from '../dtos/player.request.dto.js';
import { LearningService } from '../services/learning.service.js';

@Controller('api/courses/:course')
@ApiTags('Learning')
@UseGuards(PilotGuard)
export class LearningController {
  constructor(private readonly learning: LearningService) {}
  @Get('progress')
  @ApiOkResponse({ type: CourseProgressDto })
  progress(
    @Session() session: UserSession,
    @Param('course', ParseUUIDPipe) course: string,
  ) {
    return this.learning.progress(session.user.id, course);
  }
  @Put('progress')
  @RateLimitMutation('READING_AUTOSAVE')
  @ApiOkResponse({ type: ReadingDto })
  update(
    @Session() session: UserSession,
    @Param('course', ParseUUIDPipe) course: string,
    @Body() input: SaveReadingDto,
  ) {
    return this.learning.save(
      session.user.id,
      session.user.name,
      course,
      input,
    );
  }
  @Put('playback')
  @RateLimitMutation()
  @ApiOkResponse({ type: PlaybackDto })
  playback(
    @Session() session: UserSession,
    @Param('course', ParseUUIDPipe) course: string,
    @Body() input: SavePlaybackDto,
  ) {
    return this.learning.playback(session.user.id, course, input);
  }
  @Get('materials/:file')
  @ApiHeader({ name: 'range', required: false })
  @ApiResponse({
    status: 206,
    description: 'Partial content',
    content: {
      'audio/mpeg': { schema: { type: 'string', format: 'binary' } },
      'video/webm': { schema: { type: 'string', format: 'binary' } },
      'text/plain': { schema: { type: 'string', format: 'binary' } },
    },
  })
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  @Header('Accept-Ranges', 'bytes')
  @ApiOkResponse({
    content: {
      'audio/mpeg': { schema: { type: 'string', format: 'binary' } },
      'video/webm': { schema: { type: 'string', format: 'binary' } },
      'text/plain': { schema: { type: 'string', format: 'binary' } },
    },
  })
  async material(
    @Session() session: UserSession,
    @Param('course', ParseUUIDPipe) course: string,
    @Param('file') file: string,
    @Query() query: MaterialQueryDto,
    @Res({ passthrough: true }) response: Response,
    @Headers('range') range?: string,
  ) {
    const data = await this.learning.material(
      session.user.id,
      course,
      file,
      query,
      range,
    );
    if (range) {
      response.status(206);
      response.setHeader(
        'Content-Range',
        'bytes ' + data.start + '-' + data.end + '/' + data.size,
      );
    }
    return new StreamableFile(data.stream, {
      type: data.type,
      disposition: data.disposition,
      length: data.end - data.start + 1,
    });
  }

  @Get('player')
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({ type: PlayerDto })
  player(
    @Session() session: UserSession,
    @Param('course', ParseUUIDPipe) course: string,
    @Query() query: PlayerQueryDto,
  ) {
    return this.learning.player(session.user.id, course, query.lesson);
  }
}
