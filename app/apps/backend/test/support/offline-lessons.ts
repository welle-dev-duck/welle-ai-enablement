import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { resolve } from 'node:path';
export function offlineLessons() {
  const course: {
    id: number;
    title: string;
    blocks: [string, string[], boolean][];
    fb: number[];
  }[] = [];
  for (const name of [
    'lessons/1',
    'lessons/2',
    'lessons/3',
    'lessons/4',
    'lessons/5',
    'lessons/6',
    'narration-times',
  ]) {
    runInNewContext(
      readFileSync(resolve('../../../kurzus/' + name + '.js'), 'utf8'),
      { course },
    );
  }
  return course;
}
