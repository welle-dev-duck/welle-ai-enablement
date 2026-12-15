import { CompletionService } from './completion.service.js';
import { randomUUIDv7 } from 'node:crypto';
import { thresholdFor } from '../utils/assessment.js';
import { PracticeRepository } from '../repositories/practice.repository.js';
import { MaterialsService } from './materials.service.js';
import type { MaterialQueryDto } from '../dtos/material.request.dto.js';
import type {
  SavePlaybackDto,
  SaveReadingDto,
} from '../dtos/player.request.dto.js';
import { ProgressRepository } from '../repositories/progress.repository.js';
import { Inject, Injectable } from '@nestjs/common';
import {
  ServiceValidationError,
  ServiceForbiddenError,
  ServiceNotFoundError,
} from '../../../common/errors/service.error.js';
import { CATALOG_READS } from '../../catalog/catalog.tokens.js';
import type { CatalogReads } from '../../catalog/interfaces/catalog-reads.interface.js';
import { COURSE_LICENSES } from '../../licensing/licensing.tokens.js';
import type { CourseLicenses } from '../../licensing/interfaces/course-licenses.interface.js';
import type {
  PlaybackDto,
  PlayerDto,
  ReadingDto,
  CourseProgressDto,
} from '../dtos/player.response.dto.js';

@Injectable()
export class LearningService {
  constructor(
    private readonly completions: CompletionService,
    private readonly practiceResults: PracticeRepository,
    private readonly media: MaterialsService,
    private readonly records: ProgressRepository,
    @Inject(CATALOG_READS) private readonly catalog: CatalogReads,
    @Inject(COURSE_LICENSES) private readonly licenses: CourseLicenses,
  ) {}

  async content(learner: string, courseId: string) {
    if (!(await this.licenses.owns(learner, courseId)))
      throw new ServiceForbiddenError();
    return this.catalog.content(courseId);
  }
  async save(
    learnerId: string,
    learnerName: string,
    courseId: string,
    input: SaveReadingDto,
  ): Promise<ReadingDto> {
    const { course, version } = await this.content(learnerId, courseId);
    const lesson = course.lessons.find(
      (l) => l.id === input.lesson.toLowerCase(),
    );
    if (!lesson) throw new ServiceNotFoundError();
    if (input.position >= lesson.blocks.length)
      throw new ServiceValidationError();
    const row = await this.records.save({
      learnerId,
      courseId,
      lessonId: lesson.id,
      firstVersion: version,
      position: input.position,
      completedAt: input.complete ? new Date() : null,
    });
    if (
      row.completedAt &&
      (input.complete ||
        !(await this.completions.recorded(learnerId, course.id, version)))
    )
      await this.completions.evaluate(learnerId, learnerName, course, version);
    return {
      lesson: row.lessonId,
      position: row.position,
      completed: Boolean(row.completedAt),
    };
  }

  async playback(
    learnerId: string,
    courseId: string,
    input: SavePlaybackDto,
  ): Promise<PlaybackDto> {
    const { course, version } = await this.content(learnerId, courseId);
    const lesson = course.lessons.find(
      (l) => l.id === input.lesson.toLowerCase(),
    );
    if (!lesson) throw new ServiceNotFoundError();
    const { voice, offset, rate } = input;
    const recording = lesson.narration?.recordings.find(
      (r) => r.voice === voice,
    );
    if (!recording || offset > recording.times.at(-1)!)
      throw new ServiceValidationError();
    await this.records.save({
      learnerId,
      courseId,
      lessonId: lesson.id,
      firstVersion: version,
      voice,
      offset,
      rate,
      position: 0,
    });
    return { lesson: lesson.id, voice, offset, rate };
  }
  async progress(
    learner: string,
    courseId: string,
  ): Promise<CourseProgressDto> {
    const { course, version } = await this.content(learner, courseId);
    const rows = await this.records.list(learner, courseId);
    const ids = new Set(course.lessons.map((l) => l.id));
    const { requirements, completion } = await this.completions.status(
      learner,
      course,
      version,
    );
    return {
      requirements,
      completion,
      version,
      total: ids.size,
      completed: rows.filter((r) => r.completedAt && ids.has(r.lessonId))
        .length,
      started: rows.length > 0,
    };
  }

  async material(
    learner: string,
    courseId: string,
    file: string,
    query: MaterialQueryDto,
    range?: string,
  ) {
    const { course } = await this.content(learner, courseId);
    if (
      !course.lessons.some(
        (l) =>
          l.narration?.recordings.some((r) => r.asset === file) ||
          l.blocks.some((block) => block.asset === file),
      )
    )
      throw new ServiceNotFoundError();
    return this.media.open(learner, courseId, file, query, range);
  }
  async player(
    learner: string,
    courseId: string,
    lessonId?: string,
  ): Promise<PlayerDto> {
    const { course, version } = await this.content(learner, courseId);
    const rows = await this.records.list(learner, courseId);
    const saved = new Map(rows.map((row) => [row.lessonId, row]));
    const firstVersion = Math.min(
      version,
      ...rows.map((row) => row.firstVersion),
    );
    const original =
      firstVersion < version
        ? new Set(await this.catalog.lessonIds(courseId, firstVersion))
        : null;
    const chapters = new Map(course.chapters.map((c) => [c.id, c.title]));
    const outline = course.lessons.map(({ id, title, chapterId }) => ({
      id,
      title,
      chapterId,
      completed: Boolean(saved.get(id)?.completedAt),
      added: Boolean(original && !original.has(id) && !saved.has(id)),
      chapter: chapters.get(chapterId)!,
    }));
    const index = lessonId
      ? outline.findIndex((l) => l.id === lessonId.toLowerCase())
      : Math.max(
          0,
          outline.findIndex((l) => l.id === rows[0]?.lessonId),
        );
    if (index < 0) throw new ServiceNotFoundError();
    const source = course.lessons[index].blocks;
    const latest = await this.practiceResults.latest(
      learner,
      courseId,
      source.flatMap((b) => (b.practice ? [b.practice.id] : [])),
      version,
    );
    const blocks = source.map(
      ({ kind, text, emphasis, steps, frames, terms, asset, practice }) => ({
        practice: practice
          ? {
              version,
              id: practice.id,
              mode: practice.mode,
              options:
                practice.mode === 'sequence'
                  ? practice.solution.split(' → ').sort()
                  : practice.options,
              latest: latest.get(practice.id),
            }
          : undefined,
        filename: asset,
        url: asset ? this.media.url(learner, courseId, asset) : undefined,
        kind,
        text,
        emphasis,
        steps,
        frames,
        terms,
      }),
    );
    const position = Math.min(
      saved.get(outline[index].id)?.position ?? 0,
      blocks.length - 1,
    );
    const { id, narration } = course.lessons[index];
    const recordings =
      narration?.recordings.map(({ asset, ...track }) => ({
        ...track,
        url: this.media.url(learner, courseId, asset),
      })) ?? [];
    const previous = saved.get(id);
    const track = recordings.find((r) => r.voice === previous?.voice);
    const playback =
      track && previous
        ? {
            lesson: id,
            voice: track.voice,
            rate: Number(previous.rate?.toFixed(3) ?? 1),
            offset: Math.min(previous.offset ?? 0, track.times.at(-1)!),
          }
        : null;
    return {
      ...outline[index],
      status: await this.completions.status(learner, course, version),
      assessments: course.assessments.map((a) => ({
        id: a.id,
        title: a.title,
        requestId: randomUUIDv7(),
        kind: a.kind,
        threshold: thresholdFor(a),
        questions: a.questions.map(({ prompt, options, milestone }) => ({
          milestone: !!milestone,
          prompt,
          options,
        })),
      })),
      version,
      position,
      outline,
      blocks,
      recordings,
      sentences: narration?.sentences ?? [],
      playback,
    };
  }
}
