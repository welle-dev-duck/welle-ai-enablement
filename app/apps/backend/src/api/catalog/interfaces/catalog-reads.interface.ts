import type { CourseSummaryDto } from '../dtos/course.response.dto.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type { PilotCourse } from '../types/course.types.js';

export interface CatalogReads {
  list(tx?: AppTransaction): Promise<CourseSummaryDto[]>;
  summary(
    slug: string,
    tx?: AppTransaction,
    includeHidden?: boolean,
  ): Promise<{ id: string; price: number; title: string; version: number }>;
  lessonIds(courseId: string, version: number): Promise<string[]>;
  content(
    courseId: string,
    tx?: AppTransaction,
  ): Promise<{ course: PilotCourse; version: number }>;
  slugs(tx?: AppTransaction): Promise<(courseId: string) => string>;
}

export interface CatalogPublication extends Pick<CatalogReads, 'list'> {
  updateOffer(
    tx: AppTransaction,
    input: {
      courseId: string;
      version: number;
      price: number;
      listed: boolean;
    },
  ): Promise<boolean>;
}
