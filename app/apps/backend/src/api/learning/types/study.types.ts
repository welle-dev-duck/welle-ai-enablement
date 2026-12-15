export const studyKinds = ['note', 'bookmark'] as const;
export type StudyKind = (typeof studyKinds)[number];
export type StudyScope = {
  learnerId: string;
  courseId: string;
  lessonId: string;
};
