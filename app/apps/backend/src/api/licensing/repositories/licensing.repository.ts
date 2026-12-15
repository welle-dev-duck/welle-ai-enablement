import type { CourseLicenses } from '../interfaces/course-licenses.interface.js';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, count, isNotNull, inArray, sum } from 'drizzle-orm';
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

@Injectable()
export class LicensingRepository implements CourseLicenses {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

  library(learnerId: string) {
    return repositoryQuery(
      this.db
        .select({ licenseId: license.id, course: license.course })
        .from(license)
        .where(eq(license.learnerId, learnerId)),
    );
  }

  async complimentary(
    tx: AppTransaction,
    learnerId: string,
    course: string,
    grantedBy: string,
    grantReason: string,
  ) {
    const rows = await tx
      .insert(license)
      .values({ id: randomUUIDv7(), learnerId, course, grantedBy, grantReason })
      .onConflictDoNothing({ target: [license.learnerId, license.course] })
      .returning({ id: license.id });
    return rows.length === 1;
  }
  supportClaims(userId: string) {
    return repositoryQuery(
      this.db
        .select({
          course: license.course,
          orderId: license.orderId,
          claimedAt: license.claimedAt,
        })
        .from(license)
        .where(eq(license.learnerId, userId)),
    );
  }
  async capacities(ids: string[]) {
    if (!ids.length) return [];
    const batches = await repositoryQuery(
      this.db
        .select({
          id: batch.orderId,
          quantity: batch.quantity,
          disabled: batch.disabled,
          used: count(license.id),
        })
        .from(batch)
        .leftJoin(license, eq(batch.orderId, license.orderId))
        .where(and(inArray(batch.orderId, ids), isNotNull(batch.teamId)))
        .groupBy(batch.orderId),
    );
    return batches.map(({ id, disabled, quantity, used }) => ({
      id,
      disabled,
      remaining: quantity - used,
    }));
  }
  async replaceByOrder(tx: AppTransaction, id: string) {
    const [row] = await tx
      .update(batch)
      .set({ link: randomUUIDv7(), disabled: false })
      .where(and(eq(batch.orderId, id), isNotNull(batch.teamId)))
      .returning({ link: batch.link });
    return row;
  }
  async teamClaims(
    tx: AppTransaction,
    teamId: string,
    people: string[],
    course?: string,
  ) {
    const scope = and(
      eq(batch.teamId, teamId),
      course ? eq(batch.course, course) : undefined,
    );
    const [total] = await tx
      .select({ n: sum(batch.quantity) })
      .from(batch)
      .where(scope);
    const [used] = await tx
      .select({ n: count() })
      .from(batch)
      .innerJoin(license, eq(batch.orderId, license.orderId))
      .where(scope);
    const claims = await tx
      .select({
        id: license.id,
        learnerId: license.learnerId,
        course: license.course,
      })
      .from(batch)
      .innerJoin(license, eq(batch.orderId, license.orderId))
      .where(and(scope, inArray(license.learnerId, people)));
    const purchased = Number(total.n ?? 0);
    return {
      claims,
      seats: { purchased, claimed: used.n, remaining: purchased - used.n },
    };
  }
  async owns(
    learnerId: string,
    course: string,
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
    course: string,
    licenseId: string = randomUUIDv7(),
  ) {
    const rows = await tx
      .insert(license)
      .values({ id: licenseId, orderId, learnerId, course })
      .onConflictDoNothing({ target: [license.learnerId, license.course] })
      .returning({ id: license.id });
    return rows.length === 1;
  }

  async issue(
    tx: AppTransaction,
    orderId: string,
    teamId: string,
    quantity: number,
    course: string,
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
