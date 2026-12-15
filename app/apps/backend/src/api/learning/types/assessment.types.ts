import type { assessmentAttempt } from '../models/assessment.schema.js';
export type AssessmentRecord = typeof assessmentAttempt.$inferSelect;
import type { assessmentKinds } from '../../catalog/types/course.types.js';
export type AssessmentKind = (typeof assessmentKinds)[number];
