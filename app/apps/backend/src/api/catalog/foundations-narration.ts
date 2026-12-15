import type { Lesson } from './types/course.types.js';
export function transcript(lesson: Lesson) {
  const sentences = [lesson.title];
  const split = new Intl.Segmenter('hu', { granularity: 'sentence' });
  for (const block of lesson.blocks) {
    if (
      !['paragraph', 'example', 'explanation', 'question'].includes(block.kind)
    )
      continue;
    for (const { segment } of split.segment(block.text))
      if (segment.trim()) sentences.push(segment.trim());
  }
  return sentences;
}

export function narrated(
  lessons: Lesson[],
  tracks: Record<string, { asset: string; times: number[] }>,
): Lesson[] {
  return lessons.map((lesson) => ({
    ...lesson,
    narration: {
      sentences: transcript(lesson),
      recordings: [
        { voice: 'szabolcs', label: 'Szabolcs', ...tracks[lesson.id] },
      ],
    },
  }));
}
