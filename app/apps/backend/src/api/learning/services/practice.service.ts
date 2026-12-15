import { CompletionService } from './completion.service.js';
import { Injectable } from '@nestjs/common';
import { randomUUIDv7 } from 'node:crypto';
import {
  ServiceConflictError,
  ServiceNotFoundError,
  ServiceValidationError,
} from '../../../common/errors/service.error.js';
import { LearningService } from './learning.service.js';
import { PracticeRepository } from '../repositories/practice.repository.js';
@Injectable()
export class PracticeService {
  constructor(
    private readonly completions: CompletionService,
    private readonly learning: LearningService,
    private readonly attempts: PracticeRepository,
  ) {}
  async submit(
    learnerId: string,
    learnerName: string,
    courseId: string,
    task: string,
    choice: number,
    submittedVersion: number,
  ) {
    const { course, version } = await this.learning.content(
      learnerId,
      courseId,
    );
    if (version !== submittedVersion) throw new ServiceConflictError();
    const practice = course.lessons
      .flatMap((l) => l.blocks)
      .find((b) => b.practice?.id === task.toLowerCase())?.practice;
    if (!practice) throw new ServiceNotFoundError();
    let answer = practice.options[choice];
    if (practice.mode === 'sequence') {
      const steps = practice.solution.split(' → ').sort();
      const indexes = String(choice)
        .split('')
        .map((d) => Number(d) - 1);
      if (
        indexes.length !== steps.length ||
        new Set(indexes).size !== steps.length ||
        indexes.some((i) => !steps[i])
      )
        throw new ServiceValidationError();
      answer = indexes.map((i) => steps[i]).join(' → ');
    }
    if (!answer) throw new ServiceValidationError();
    const tests = practice.tests.map(({ label, outcomes }) => ({
      label,
      passed:
        practice.mode === 'sequence'
          ? answer === practice.solution
          : outcomes[choice],
    }));
    const result = await this.attempts.save({
      id: randomUUIDv7(),
      learnerId,
      courseId,
      practiceId: practice.id,
      version,
      choice,
      answer,
      tests,
      passed: tests.every((t) => t.passed),
      solution: practice.solution,
    });
    if (result.passed)
      await this.completions.evaluate(learnerId, learnerName, course, version);
    return result;
  }
  async read(learner: string, course: string, task: string, id: string) {
    await this.learning.content(learner, course);
    const row = await this.attempts.read(
      learner,
      course,
      task.toLowerCase(),
      id.toLowerCase(),
    );
    if (!row) throw new ServiceNotFoundError();
    return row;
  }
}
