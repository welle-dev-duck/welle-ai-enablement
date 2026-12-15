import type { AssessmentResultDto } from '../dtos/assessment.response.dto.js';
import { CompletionService } from './completion.service.js';
import { Injectable } from '@nestjs/common';
import { randomUUIDv7 } from 'node:crypto';
import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import {
  ServiceNotFoundError,
  ServiceConflictError,
  ServiceValidationError,
} from '../../../common/errors/service.error.js';
import type { AssessmentInputDto } from '../dtos/assessment.request.dto.js';
import type { AssessmentRecord } from '../types/assessment.types.js';
import { LearningService } from './learning.service.js';
import { AssessmentRepository } from '../repositories/assessment.repository.js';
import { thresholdFor } from '../utils/assessment.js';
function result({
  id,
  version,
  score,
  passed,
  answers,
  createdAt,
}: AssessmentRecord): AssessmentResultDto {
  return {
    id,
    version,
    score,
    passed,
    answers,
    createdAt: createdAt.toISOString(),
  };
}
@Injectable()
export class AssessmentService {
  constructor(
    private readonly completions: CompletionService,
    private readonly learning: LearningService,
    private readonly attempts: AssessmentRepository,
  ) {}
  async submit(
    learnerId: string,
    learnerName: string,
    courseId: string,
    task: string,
    input: AssessmentInputDto,
  ) {
    const { course, version } = await this.learning.content(
      learnerId,
      courseId,
    );
    const assessmentId = task.toLowerCase(),
      requestId = input.requestId.toLowerCase();
    const { answers } = input;
    const checked = async (attempt: AssessmentRecord) => {
      if (
        attempt.assessmentId !== assessmentId ||
        attempt.courseId !== courseId ||
        input.version !== attempt.version ||
        answers.length !== attempt.answers.length ||
        answers.some((a, i) => a !== attempt.answers[i])
      )
        throw new ServiceConflictError();
      if (
        (attempt.passed ||
          course.assessments
            .find((a) => a.id === assessmentId)
            ?.questions.some((q) => q.milestone)) &&
        attempt.version === version
      )
        await this.completions.evaluate(
          learnerId,
          learnerName,
          course,
          version,
        );
      return result(attempt);
    };
    const previous = await this.attempts.retry(learnerId, requestId);
    if (previous) return checked(previous);
    if (input.version !== version) throw new ServiceConflictError();
    const item = course.assessments.find((a) => a.id === assessmentId);
    if (!item) throw new ServiceNotFoundError();
    const { questions } = item;
    if (
      answers.length !== questions.length ||
      answers.some((a, i) => a >= questions[i].options.length)
    )
      throw new ServiceValidationError();
    const correct = questions.filter((q, i) => q.correct === answers[i]).length;
    const threshold = thresholdFor(item);
    const passed =
      threshold === null ? null : correct * 100 >= questions.length * threshold;
    const score = Math.floor((correct * 100) / questions.length);
    return checked(
      await this.attempts.save({
        id: randomUUIDv7(),
        learnerId,
        courseId,
        assessmentId,
        requestId,
        version,
        answers,
        score,
        passed,
      }),
    );
  }
  async history(
    learner: string,
    course: string,
    task: string,
    query: CursorPaginationRequestDto,
  ) {
    await this.learning.content(learner, course);
    const page = await this.attempts.history(
      learner,
      course,
      task.toLowerCase(),
      query,
    );
    return { data: page.data.map(result), pagination: page.pagination };
  }
}
