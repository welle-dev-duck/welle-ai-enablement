import { repositoryQuery } from '../../database/utils/repository-query.js';
import { QueueOperations } from '../types/queue-operations.types.js';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { workOutbox } from '../models/outbox.schema.js';
import type {
  AppDatabase,
  AppTransaction,
} from '../../database/types/database.types.js';
import { OutboxDispatch, type NewOutboxEvent } from '../types/outbox.types.js';
import { QueueName } from '../types/queue-routing.types.js';
import { pendingOutboxEvent } from '../utils/outbox-predicates.js';

@Injectable()
export class OutboxRepository {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}
  claimDueDeliveries(name: QueueName) {
    const dueAt = sql`coalesce(${workOutbox.leasedUntil}, ${workOutbox.createdAt})`;
    return repositoryQuery(
      this.db.transaction(async (tx) => {
        const candidates = await tx
          .select({ id: workOutbox.id, deliveredAt: workOutbox.deliveredAt })
          .from(workOutbox)
          .where(
            and(
              eq(workOutbox.queueName, name),
              pendingOutboxEvent,
              sql`${dueAt} <= now()`,
            ),
          )
          .orderBy(dueAt, workOutbox.id)
          .limit(OutboxDispatch.BATCH_SIZE)
          .for('update', { skipLocked: true });
        if (candidates.length) {
          // The lease sets the next reconciliation time after successful delivery as well.
          await tx
            .update(workOutbox)
            .set({
              leasedUntil: sql`now() + make_interval(secs => ${OutboxDispatch.LEASE_SECONDS})`,
            })
            .where(
              inArray(
                workOutbox.id,
                candidates.map(({ id }) => id),
              ),
            );
        }
        return candidates;
      }),
    );
  }

  async remove(tx: AppTransaction, ids: string[]) {
    if (ids.length)
      await repositoryQuery(
        tx.delete(workOutbox).where(inArray(workOutbox.id, ids)),
      );
  }

  async insert(
    event: NewOutboxEvent & { id: string; queueName: QueueName },
    transaction?: AppTransaction,
  ) {
    await repositoryQuery(
      (transaction ?? this.db).insert(workOutbox).values(event),
    );
  }

  async markDelivered(
    name: QueueName,
    row: { id: string; deliveredAt: Date | null },
  ) {
    await repositoryQuery(
      this.db
        .update(workOutbox)
        .set(
          row.deliveredAt
            ? { recoveredAt: sql`now()` }
            : {
                deliveredAt: sql`coalesce(${workOutbox.deliveredAt}, now())`,
              },
        )
        .where(and(eq(workOutbox.id, row.id), eq(workOutbox.queueName, name))),
    );
  }

  async isPending(name: QueueName, id: string) {
    const [pending] = await repositoryQuery(
      this.db
        .select({ id: workOutbox.id })
        .from(workOutbox)
        .where(
          and(
            eq(workOutbox.id, id),
            eq(workOutbox.queueName, name),
            pendingOutboxEvent,
          ),
        ),
    );

    return Boolean(pending);
  }

  ping(timeout: number) {
    const query = { text: 'select 1', query_timeout: timeout };
    return this.db.$client.query(query);
  }

  async pruneTerminal(hours: number) {
    const expired = await repositoryQuery(
      this.db.execute(sql`
      with candidates as (
        select id from ${workOutbox}
        where (failed_at is not null or processed_at is not null)
          and coalesce(failed_at, processed_at) < now() - make_interval(hours => ${hours})
          and (leased_until is null or leased_until <= now())
        order by coalesce(failed_at, processed_at), id
        limit ${QueueOperations.PRUNE_BATCH_SIZE}
        for update skip locked
      )
      delete from ${workOutbox} using candidates where ${workOutbox.id} = candidates.id
    `),
    );

    return expired.rowCount ?? 0;
  }

  async metrics() {
    const { rows } = await repositoryQuery(
      this.db.execute(sql`
      select queue_name as queue,
        count(*) filter (where processed_at is null and failed_at is null)::int as pending,
        coalesce(extract(epoch from (now() - min(created_at) filter (where processed_at is null and failed_at is null))), 0)::float8 as oldest_pending_seconds,
        coalesce(avg(extract(epoch from (delivered_at - created_at))), 0)::float8 as average_delivery_seconds,
        count(*) filter (where failed_at is not null)::int as failed_handlers,
        count(*) filter (where recovered_at is not null)::int as recovered
      from ${workOutbox} group by queue_name order by queue_name
    `),
    );

    return rows;
  }

  async pendingEvent(id: string, queueName: QueueName) {
    const [event] = await repositoryQuery(
      this.db
        .select({ kind: workOutbox.kind, payload: workOutbox.payload })
        .from(workOutbox)
        .where(this.pendingScope(id, queueName)),
    );
    return event;
  }

  finish(id: string, queueName: QueueName, failed: boolean) {
    return repositoryQuery(
      this.db
        .update(workOutbox)
        .set(failed ? { failedAt: sql`now()` } : { processedAt: sql`now()` })
        .where(this.pendingScope(id, queueName)),
    );
  }

  private pendingScope(id: string, queueName: QueueName) {
    return and(
      eq(workOutbox.id, id),
      eq(workOutbox.queueName, queueName),
      pendingOutboxEvent,
    );
  }
}
