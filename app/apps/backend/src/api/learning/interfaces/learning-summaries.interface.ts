import type { AppTransaction } from '../../../database/types/database.types.js';
export interface LearningSummaries {
  summaries(
    tx: AppTransaction,
    course: string,
    lessons: string[],
    people: string[],
  ): Promise<
    {
      learnerId: string;
      progress: number;
      lastActivity: Date | null;
      completedAt: Date | null;
    }[]
  >;
}
