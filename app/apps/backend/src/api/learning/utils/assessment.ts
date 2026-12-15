import type { Assessment } from '../../catalog/types/course.types.js';
export function thresholdFor(item: Assessment) {
  return item.kind === 'diagnostic' ? null : (item.threshold ?? 80);
}
