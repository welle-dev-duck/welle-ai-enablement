import { Inject, Injectable } from '@nestjs/common';
import { COURSE_NOTICES } from '../../notices/notices.tokens.js';
import type { CourseNotices } from '../../notices/interfaces/course-notices.interface.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { CertificateService } from './certificate.service.js';
import { randomUUIDv7 } from 'node:crypto';
import type { PilotCourse } from '../../catalog/types/course.types.js';
import type {
  RequirementsDto,
  RequirementDto,
} from '../dtos/completion.response.dto.js';
import { CompletionRepository } from '../repositories/completion.repository.js';
import { thresholdFor } from '../utils/assessment.js';
@Injectable()
export class CompletionService {
  constructor(
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
    @Inject(COURSE_NOTICES)
    private readonly notices: Pick<CourseNotices, 'send'>,
    private readonly certificates: CertificateService,
    private readonly records: CompletionRepository,
  ) {}
  private async requirements(
    learner: string,
    course: PilotCourse,
    version: number,
  ) {
    const done = await this.records.successes(learner, course.id, version);
    const required: RequirementDto[] = [];
    for (const lesson of course.lessons) {
      if (lesson.required)
        required.push({
          id: lesson.id,
          title: lesson.title,
          satisfied: done.has(lesson.id),
          exercise: false,
        });
      for (const { practice, text } of lesson.blocks)
        if (practice?.required)
          required.push({
            id: practice.id,
            title: lesson.title + ' · ' + text.split(' · ')[0],
            satisfied: done.has(practice.id),
            exercise: true,
          });
    }
    for (const test of course.assessments) {
      if (
        test.kind === 'diagnostic' ||
        (test.kind !== 'final' && !test.required)
      )
        continue;
      const milestones = test.questions.some((q) => q.milestone);
      const attempts = milestones
        ? await this.records.quizAnswers(learner, course.id, version, test.id)
        : [];
      required.push({
        id: test.id,
        title: test.title,
        exercise: false,
        satisfied: milestones
          ? test.questions.every(
              (q, i) =>
                !q.milestone ||
                attempts.some((a) => a.answers[i] === q.correct),
            )
          : done.has(test.id),
        threshold: milestones ? undefined : (thresholdFor(test) ?? undefined),
      });
    }
    return required;
  }
  async recorded(learner: string, course: string, version: number) {
    return (await this.records.latest(learner, course))?.version === version;
  }
  async evaluate(
    learnerId: string,
    learnerName: string,
    course: PilotCourse,
    version: number,
  ) {
    const required = await this.requirements(learnerId, course, version);
    if (!required.length || !required.every((r) => r.satisfied)) return;
    const completion = await this.work.run(async (tx) => {
      const row = await this.records.record(tx, {
        id: randomUUIDv7(),
        learnerId,
        learnerName: learnerName.trim(),
        courseId: course.id,
        courseTitle: course.title,
        version,
      });
      if (row)
        await this.notices.send(tx, {
          recipient: learnerId,
          outcome: 'completion:' + row.id,
          subject: 'Kurzus teljesítve',
          detail: course.title + ' · v' + version,
          href: '/library?completion=' + row.id + '#certificates',
        });
      return row;
    });
    if (learnerName.trim()) {
      const row =
        completion ?? (await this.records.latest(learnerId, course.id));
      if (row) await this.certificates.prepare(learnerId, row.id);
    }
  }
  async status(
    learner: string,
    course: PilotCourse,
    version: number,
  ): Promise<RequirementsDto> {
    const requirements = await this.requirements(learner, course, version);
    const row = await this.records.latest(learner, course.id);
    return {
      version,
      requirements,
      completion: row
        ? {
            id: row.id,
            version: row.version,
            completedAt: row.completedAt.toISOString(),
          }
        : null,
    };
  }
}
