import type { LearningSummaries } from '../interfaces/learning-summaries.interface.js';
import { courseCompletion } from '../models/completion.schema.js';
import { assessmentAttempt } from '../models/assessment.schema.js';
import { count, max, min, inArray } from 'drizzle-orm';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, sql } from 'drizzle-orm';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { lessonProgress as progress } from '../models/progress.schema.js';

@Injectable()
export class ProgressRepository implements LearningSummaries {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}
  async summaries(
    tx: AppTransaction,
    course: string,
    lessons: string[],
    people: string[],
  ) {
    const p = progress,
      c = courseCompletion,
      a = assessmentAttempt;
    const reads = await tx
      .select({
        id: p.learnerId,
        n: count(p.completedAt),
        time: max(p.updatedAt),
      })
      .from(p)
      .where(
        and(
          eq(p.courseId, course),
          inArray(p.learnerId, people),
          inArray(p.lessonId, lessons),
        ),
      )
      .groupBy(p.learnerId);
    const completions = await tx
      .select({ id: c.learnerId, time: min(c.completedAt) })
      .from(c)
      .where(and(eq(c.courseId, course), inArray(c.learnerId, people)))
      .groupBy(c.learnerId);
    const attempts = await tx
      .select({ id: a.learnerId, time: max(a.createdAt) })
      .from(a)
      .where(and(eq(a.courseId, course), inArray(a.learnerId, people)))
      .groupBy(a.learnerId);
    return people.map((learnerId) => {
      const read = reads.find((r) => r.id === learnerId),
        completedAt = completions.find((r) => r.id === learnerId)?.time ?? null;
      const last = Math.max(
        read?.time?.getTime() ?? 0,
        completedAt?.getTime() ?? 0,
        attempts.find((r) => r.id === learnerId)?.time?.getTime() ?? 0,
      );
      return {
        learnerId,
        progress: completedAt
          ? 100
          : Math.round(((read?.n ?? 0) * 100) / lessons.length),
        lastActivity: last ? new Date(last) : null,
        completedAt,
      };
    });
  }
  list(learner: string, course: string) {
    return repositoryQuery(
      this.db
        .select()
        .from(progress)
        .where(
          and(eq(progress.learnerId, learner), eq(progress.courseId, course)),
        )
        .orderBy(desc(progress.updatedAt)),
    );
  }
  async save(input: typeof progress.$inferInsert) {
    const [row] = await repositoryQuery(
      this.db
        .insert(progress)
        .values(input)
        .onConflictDoUpdate({
          target: [progress.learnerId, progress.courseId, progress.lessonId],
          set: {
            voice: input.voice,
            offset: input.offset,
            rate: input.rate,
            position: input.voice ? undefined : input.position,
            updatedAt: sql`clock_timestamp()`,
            completedAt: input.completedAt
              ? sql`coalesce(${progress.completedAt}, now())`
              : undefined,
          },
        })
        .returning(),
    );
    return row;
  }
}
