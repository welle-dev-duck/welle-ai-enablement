import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { and, count, eq, inArray, sql } from 'drizzle-orm';
import type { QuoteProjectReads } from '../interfaces/quote-project-reads.interface.js';
import { publication, quote } from '../models/quote.schema.js';

@Injectable()
export class QuoteProjectReadsRepository implements QuoteProjectReads {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

  async counts(organizationId: string, ids: string[], tx?: AppTransaction) {
    if (!ids.length) return [];
    return repositoryQuery(
      (tx ?? this.db)
        .select({ projectId: quote.projectId, value: count() })
        .from(quote)
        .where(
          and(
            eq(quote.organizationId, organizationId),
            inArray(quote.projectId, ids),
          ),
        )
        .groupBy(quote.projectId),
    );
  }

  async deletionImpact(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
  ) {
    const scope = and(
      eq(quote.organizationId, organizationId),
      inArray(quote.projectId, ids),
    );
    const quotes = await repositoryQuery(
      tx
        .select({ id: quote.id, projectId: quote.projectId })
        .from(quote)
        .where(scope),
    );
    const links = await repositoryQuery(
      tx
        .select({ projectId: quote.projectId, value: count() })
        .from(publication)
        .innerJoin(quote, eq(publication.quoteId, quote.id))
        .where(and(eq(publication.organizationId, organizationId), scope))
        .groupBy(quote.projectId),
    );
    return { quotes, links };
  }

  activityTargets(organizationId: string) {
    return sql`select ${quote.id}, ${quote.title} from ${quote} where ${quote.organizationId} = ${organizationId}`;
  }

  ownedIds(organizationId: string, ids: string[]) {
    return sql`select ${quote.id} from ${quote} where ${and(
      eq(quote.organizationId, organizationId),
      inArray(quote.id, ids),
    )}`;
  }
}
