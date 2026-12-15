import { z } from 'zod';

export const CourseId = {
  FOUNDATIONS: '01a2771e-2811-78af-a430-f3b95550aeeb',
  ENGINEERING: '01a2771e-2811-7b07-a168-81136ee59e88',
} as const;
export const CourseCover = ['bird', 'plane'] as const;
const text = z
  .string()
  .trim()
  .min(1)
  .refine((value) => !value.includes('\0') && !/\p{Surrogate}/u.test(value));
const itemId = z.uuidv7().toLowerCase();
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const item = z.strictObject({ id: itemId, title: text });
export const BlockKind = [
  'heading',
  'solution',
  'tokens',
  'context',
  'approval',
  'exercise',
  'scenario',
  'code',
  'video',
  'prompt',
  'download',
  'paragraph',
  'example',
  'diagram',
  'question',
  'explanation',
] as const;
const practice = z
  .strictObject({
    id: itemId,
    mode: z.enum(['sequence', 'spec']).optional(),
    required: z.boolean().optional(),
    options: z.array(text).min(2),
    tests: z
      .array(z.strictObject({ label: text, outcomes: z.array(z.boolean()) }))
      .min(1),
    solution: text,
  })
  .refine(
    ({ tests, options }) =>
      tests.every((t) => t.outcomes.length === options.length) &&
      options.some((_, i) => tests.every((t) => t.outcomes[i])),
    'Invalid practice checks',
  );
const block = z
  .strictObject({
    kind: z.enum(BlockKind),
    practice: practice.optional(),
    asset: z
      .string()
      .regex(/^[a-z0-9-]+\.(webm|txt)$/)
      .optional(),
    text,
    emphasis: text.optional(),
    terms: z.array(z.strictObject({ term: text, definition: text })).optional(),
    frames: z
      .array(
        z.strictObject({
          screen: text,
          explanation: text,
          percent: z.number().min(0).max(100).optional(),
        }),
      )
      .optional(),
    steps: z.array(text).min(2).optional(),
  })
  .refine(
    (b) =>
      (b.kind === 'video'
        ? b.asset?.endsWith('.webm')
        : b.kind === 'download'
          ? b.asset?.endsWith('.txt')
          : !b.asset) &&
      (b.kind === 'exercise' || b.kind === 'scenario') ===
        Boolean(b.practice) &&
      ['diagram', 'context'].includes(b.kind) === Boolean(b.steps) &&
      (!b.frames ||
        (b.kind === 'diagram' && b.frames.length === b.steps?.length)) &&
      (!b.emphasis || b.text.includes(b.emphasis)) &&
      (!b.terms || b.terms.every((entry) => b.text.includes(entry.term))),
    'Invalid lesson block',
  );
const narration = z
  .strictObject({
    sentences: z.array(text).min(1),
    recordings: z
      .array(
        z.strictObject({
          voice: text,
          label: text,
          asset: z.string().regex(/^[a-z0-9-]+\.mp3$/),
          times: z.array(z.int32().nonnegative()),
        }),
      )
      .min(1),
  })
  .refine(
    ({ sentences, recordings }) =>
      new Set(recordings.map((r) => r.voice)).size === recordings.length &&
      recordings.every(
        ({ times }) =>
          times.length === sentences.length + 1 &&
          times.every((t, i) => (i === 0 ? t === 0 : t > times[i - 1])),
      ),
    'Invalid recording timeline',
  );
const lesson = item.extend({
  required: z.boolean().optional(),
  narration: narration.optional(),
  chapterId: itemId,
  blocks: z.array(block).min(1),
});
export type Lesson = z.infer<typeof lesson>;
export const assessmentKinds = ['diagnostic', 'quiz', 'final'] as const;
const assessment = item.extend({
  kind: z.enum(assessmentKinds),
  required: z.boolean().optional(),
  chapterId: itemId.optional(),
  threshold: z.int32().min(1).max(100).optional(),
  questions: z
    .array(
      z
        .strictObject({
          milestone: z.boolean().optional(),
          prompt: text,
          options: z.array(text).min(2),
          explanation: text.optional(),
          correct: z.int32().nonnegative(),
        })
        .refine((q) => q.correct < q.options.length),
    )
    .min(1),
});
export const engineeringSection = z.strictObject({
  chapters: z.array(item),
  lessons: z.array(lesson),
  assessments: z.array(assessment),
});
export type Assessment = z.infer<typeof assessment>;
const course = z
  .strictObject({
    id: z.enum(CourseId),
    slug: z.string().regex(slugPattern),
    title: text,
    price: z.int32().positive(),
    description: text,
    level: text,
    label: text,
    cover: z.enum(CourseCover),
    duration: text,
    language: text,
    prerequisite: text,
    chapters: z.array(item).min(1),
    assessments: z.array(assessment).min(1),
    lessons: z.array(lesson).min(1),
  })
  .refine(
    (c) =>
      c.assessments.every(
        (a) => !a.chapterId || c.chapters.some((ch) => ch.id === a.chapterId),
      ) &&
      c.lessons.every((l) => c.chapters.some((ch) => ch.id === l.chapterId)),
    'Unknown lesson chapter',
  );

export const catalogSchema = z
  .strictObject({
    version: z.int32().positive(),
    courses: z.array(course).length(Object.keys(CourseId).length),
  })
  .refine(({ courses }) => {
    const ids = courses.flatMap((c) =>
      [
        c,
        ...c.chapters,
        ...c.assessments,
        ...c.lessons,
        ...c.lessons.flatMap((l) =>
          l.blocks.flatMap((b) => (b.practice ? [b.practice] : [])),
        ),
      ].map((item) => item.id),
    );
    return (
      new Set(ids).size === ids.length &&
      new Set(courses.map((c) => c.slug)).size === courses.length
    );
  }, 'Duplicate catalog identity or slug');

export type CatalogRevision = z.infer<typeof catalogSchema>;
export type PilotCourse = CatalogRevision['courses'][number];
