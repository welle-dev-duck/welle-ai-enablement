import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, isNull } from 'drizzle-orm';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { publication } from '../models/quote.schema.js';
import type {
  PublicationInsert,
  PublicationDecision,
} from '../types/publication.types.js';

@Injectable()
export class PublicationsRepository {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

  list(organizationId: string, quoteId: string) {
    return repositoryQuery(
      this.db.query.publication.findMany({
        columns: { pdf: false, logoData: false, evidence: false },
        where: this.scope(organizationId, quoteId),
        orderBy: desc(publication.id),
      }),
    );
  }

  findVersion(organizationId: string, quoteId: string, version: number) {
    return repositoryQuery(
      this.db.query.publication.findFirst({
        where: and(
          this.scope(organizationId, quoteId),
          eq(publication.version, version),
        ),
      }),
    );
  }

  findPublic(id: string) {
    return repositoryQuery(
      this.db.query.publication.findFirst({ where: eq(publication.id, id) }),
    );
  }

  find(
    tx: AppTransaction,
    organizationId: string,
    quoteId: string,
    id: string,
  ) {
    return repositoryQuery(
      tx.query.publication.findFirst({
        where: and(this.scope(organizationId, quoteId), eq(publication.id, id)),
      }),
    );
  }

  supersede(tx: AppTransaction, organizationId: string, quoteId: string) {
    return repositoryQuery(
      tx
        .update(publication)
        .set({ supersededAt: new Date() })
        .where(
          and(
            this.scope(organizationId, quoteId),
            isNull(publication.supersededAt),
            isNull(publication.revokedAt),
          ),
        ),
    );
  }

  async insert(tx: AppTransaction, values: PublicationInsert) {
    const [row] = await repositoryQuery(
      tx.insert(publication).values(values).returning(),
    );
    return row;
  }

  async revoke(
    tx: AppTransaction,
    organizationId: string,
    quoteId: string,
    id: string,
  ) {
    const [row] = await repositoryQuery(
      tx
        .update(publication)
        .set({ revokedAt: new Date() })
        .where(and(this.scope(organizationId, quoteId), eq(publication.id, id)))
        .returning(),
    );
    return row;
  }

  decide(
    tx: AppTransaction,
    organizationId: string,
    quoteId: string,
    id: string,
    decision: PublicationDecision,
  ) {
    return repositoryQuery(
      tx
        .update(publication)
        .set(decision)
        .where(
          and(this.scope(organizationId, quoteId), eq(publication.id, id)),
        ),
    );
  }

  private scope(organizationId: string, quoteId: string) {
    return and(
      eq(publication.organizationId, organizationId),
      eq(publication.quoteId, quoteId),
    );
  }
}
