import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, count, isNotNull } from 'drizzle-orm';
import { randomUUIDv7 } from 'node:crypto';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import {
  courseBatch as batch,
  courseLicense as license,
} from '../models/license.schema.js';
import type { CourseSlug } from '../../catalog/types/course.types.js';

@Injectable()
export class LicensingRepository {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

  library(learnerId: string) {
    return repositoryQuery(
      this.db
        .select({ course: license.course })
        .from(license)
        .where(eq(license.learnerId, learnerId)),
    );
  }

  async owns(
    learnerId: string,
    course: CourseSlug,
    tx: AppTransaction | AppDatabase = this.db,
  ) {
    const [row] = await repositoryQuery(
      tx
        .select({ id: license.id })
        .from(license)
        .where(
          and(eq(license.learnerId, learnerId), eq(license.course, course)),
        ),
    );
    return Boolean(row);
  }

  async grant(
    tx: AppTransaction,
    orderId: string,
    learnerId: string,
    course: CourseSlug,
  ) {
    const rows = await tx
      .insert(license)
      .values({ id: randomUUIDv7(), orderId, learnerId, course })
      .onConflictDoNothing({ target: [license.learnerId, license.course] })
      .returning({ id: license.id });
    return rows.length === 1;
  }

  async issue(
    tx: AppTransaction,
    orderId: string,
    teamId: string,
    quantity: number,
    course: CourseSlug,
  ) {
    await tx
      .insert(batch)
      .values({ orderId, teamId, quantity, course, link: randomUUIDv7() });
  }

  async find(link: string, tx?: AppTransaction) {
    const query = (tx ?? this.db)
      .select()
      .from(batch)
      .where(and(eq(batch.link, link), isNotNull(batch.teamId)));
    const [row] = await repositoryQuery(tx ? query.for('update') : query);
    return row;
  }

  async used(orderId: string, tx: AppTransaction | AppDatabase = this.db) {
    const [row] = await repositoryQuery(
      tx
        .select({ used: count() })
        .from(license)
        .where(eq(license.orderId, orderId)),
    );
    return row.used;
  }

  async list(teamId: string) {
    const rows = await repositoryQuery(
      this.db
        .select({
          orderId: batch.orderId,
          course: batch.course,
          link: batch.link,
          quantity: batch.quantity,
          disabled: batch.disabled,
          used: count(license.id),
        })
        .from(batch)
        .leftJoin(license, eq(batch.orderId, license.orderId))
        .where(eq(batch.teamId, teamId))
        .groupBy(batch.orderId),
    );
    return rows.map(({ used, ...row }) => ({
      ...row,
      remaining: row.quantity - used,
    }));
  }

  async change(teamId: string, link: string, disable: boolean) {
    const rows = await repositoryQuery(
      this.db
        .update(batch)
        .set(
          disable
            ? { disabled: true }
            : { link: randomUUIDv7(), disabled: false },
        )
        .where(and(eq(batch.teamId, teamId), eq(batch.link, link)))
        .returning({ id: batch.orderId }),
    );
    return rows.length === 1;
  }
}
