import { isDeepStrictEqual } from 'node:util';
import { RepositoryNotFoundError } from '../../../common/errors/repository.error.js';
import type { CourseSummaryDto } from '../dtos/course.response.dto.js';
import type {
  CatalogReads,
  CatalogPublication,
} from '../interfaces/catalog-reads.interface.js';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { desc, eq } from 'drizzle-orm';
import { randomUUIDv7 } from 'node:crypto';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { catalogCourse, catalogRevision } from '../models/catalog.schema.js';
import type { CatalogRevision } from '../types/course.types.js';

@Injectable()
export class CatalogRepository implements CatalogReads, CatalogPublication {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

  async latest(tx?: AppTransaction) {
    const [revision] = await repositoryQuery(
      (tx ?? this.db)
        .select()
        .from(catalogRevision)
        .orderBy(desc(catalogRevision.version))
        .limit(1),
    );
    return revision;
  }

  async publish(revision: CatalogRevision) {
    // A release that changes only another course or pricing must not invalidate prior assessments.
    const previous = await this.latest();
    if (previous && previous.version >= revision.version) return false;
    const courses = revision.courses.map((course) => {
      const stored = previous?.courses.find((c) => c.id === course.id);
      const unchanged =
        stored &&
        isDeepStrictEqual(
          [stored.chapters, stored.lessons, stored.assessments],
          [course.chapters, course.lessons, course.assessments],
        );
      return {
        ...course,
        learningVersion: unchanged
          ? (stored.learningVersion ?? previous!.version)
          : revision.version,
      };
    });
    const rows = await repositoryQuery(
      this.db
        .insert(catalogRevision)
        .values({ id: randomUUIDv7(), ...revision, courses })
        .onConflictDoNothing({ target: catalogRevision.version })
        .returning({ id: catalogRevision.id }),
    );
    return rows.length === 1;
  }

  async list(tx?: AppTransaction): Promise<CourseSummaryDto[]> {
    const query = (tx ?? this.db)
      .select()
      .from(catalogCourse)
      .orderBy(catalogCourse.id);
    const offers = await repositoryQuery(tx ? query.for('share') : query);
    const { version, courses } = await this.latest(tx);
    return courses.map(
      ({
        id,
        learningVersion,
        slug,
        title,
        price,
        description,
        level,
        chapters,
        lessons,
        cover,
        label,
        duration,
        language,
        prerequisite,
      }) => {
        const offer = offers.find((o) => o.id === id);
        if (!offer) throw new RepositoryNotFoundError();
        return {
          id,
          listed: offer.listed,
          contentVersion: learningVersion ?? version,
          version: version + offer.offerRevision,
          slug,
          title,
          price: offer.priceOverride ?? price,
          description,
          level,
          cover,
          label,
          duration,
          language,
          prerequisite,
          lessonCount: lessons.length,
          chapters: chapters.map((c) => c.title),
        };
      },
    );
  }
  async updateOffer(
    tx: AppTransaction,
    input: Parameters<CatalogPublication['updateOffer']>[1],
  ) {
    const rows = await repositoryQuery(
      tx.select().from(catalogCourse).orderBy(catalogCourse.id).for('update'),
    );
    const current = rows.find((o) => o.id === input.courseId);
    if (
      !current ||
      current.offerRevision + (await this.latest(tx)).version !== input.version
    )
      return false;
    await repositoryQuery(
      tx
        .update(catalogCourse)
        .set({
          listed: input.listed,
          priceOverride: input.price,
          offerRevision: current.offerRevision + 1,
        })
        .where(eq(catalogCourse.id, input.courseId)),
    );
    return true;
  }
  async summary(
    slug: string,
    tx?: AppTransaction,
    includeHidden = false,
  ): Promise<CourseSummaryDto> {
    const course = (await this.list(tx)).find(
      (c) => c.slug === slug && (includeHidden || c.listed),
    );
    if (!course) throw new RepositoryNotFoundError();
    return course;
  }

  async slugs(tx?: AppTransaction) {
    const { courses } = await this.latest(tx);
    const names = new Map<string, string>(courses.map((c) => [c.id, c.slug]));
    return (courseId: string) => {
      const slug = names.get(courseId);
      if (!slug) throw new RepositoryNotFoundError();
      return slug;
    };
  }

  async lessonIds(courseId: string, version: number) {
    const [row] = await repositoryQuery(
      this.db
        .select({ courses: catalogRevision.courses })
        .from(catalogRevision)
        .where(eq(catalogRevision.version, version)),
    );
    return (
      row?.courses.find((c) => c.id === courseId)?.lessons.map((l) => l.id) ??
      []
    );
  }

  async content(courseId: string, tx?: AppTransaction) {
    const { version, courses } = await this.latest(tx);
    const course = courses.find((c) => c.id === courseId);
    if (!course) throw new RepositoryNotFoundError();
    return { version: course.learningVersion ?? version, course };
  }
}
