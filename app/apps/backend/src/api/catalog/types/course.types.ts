export const CourseSlug = {
  FOUNDATIONS: 'llm-fundamentals',
  ENGINEERING: 'ai-engineering-crash-course',
} as const;
export type CourseSlug = (typeof CourseSlug)[keyof typeof CourseSlug];
export type PilotCourse = {
  title: string;
  price: number;
  description: string;
  level: string;
  chapters: string[];
  lesson: {
    title: string;
    introduction: string;
    example: string;
    question: string;
    answer: string;
  };
};
