import { Injectable } from '@nestjs/common';
import { randomUUIDv7 } from 'node:crypto';
import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import {
  ServiceNotFoundError,
  ServiceValidationError,
} from '../../../common/errors/service.error.js';
import { LearningService } from './learning.service.js';
import { StudyRepository } from '../repositories/study.repository.js';
import type {
  StudyLocationDto,
  StudyTargetDto,
  WriteStudyDto,
} from '../dtos/study.request.dto.js';
@Injectable()
export class StudyService {
  constructor(
    private readonly learning: LearningService,
    private readonly entries: StudyRepository,
  ) {}
  private async authorize(
    learnerId: string,
    location: StudyLocationDto,
    position?: number,
  ) {
    const courseId = location.course.toLowerCase();
    const { course } = await this.learning.content(learnerId, courseId);
    const lesson = course.lessons.find(
      (l) => l.id === location.lesson.toLowerCase(),
    );
    if (!lesson) throw new ServiceNotFoundError();
    if (position !== undefined && position >= lesson.blocks.length)
      throw new ServiceValidationError();
    return { learnerId, courseId, lessonId: lesson.id };
  }
  async list(
    user: string,
    location: StudyLocationDto,
    query: CursorPaginationRequestDto,
  ) {
    return this.entries.list(await this.authorize(user, location), query);
  }
  async read(user: string, target: StudyTargetDto) {
    const [entry] = await this.entries.read(
      await this.authorize(user, target),
      target.id.toLowerCase(),
    );
    if (!entry) throw new ServiceNotFoundError();
    return entry;
  }
  async write(
    user: string,
    location: StudyLocationDto,
    input: WriteStudyDto,
    id?: string,
  ) {
    const scope = await this.authorize(user, location, input.position);
    const { text, position, kind } = input;
    if (
      (kind === 'note' && !text.trim()) ||
      text.includes('\0') ||
      /\p{Surrogate}/u.test(text)
    )
      throw new ServiceValidationError();
    const data = { text, position, kind };
    const [entry] = id
      ? await this.entries.update(scope, id.toLowerCase(), data)
      : await this.entries.create(scope, randomUUIDv7(), data);
    if (!entry) throw new ServiceNotFoundError();
    return entry;
  }
  async delete(user: string, target: StudyTargetDto) {
    const [entry] = await this.entries.delete(
      await this.authorize(user, target),
      target.id.toLowerCase(),
    );
    if (!entry) throw new ServiceNotFoundError();
  }
}
