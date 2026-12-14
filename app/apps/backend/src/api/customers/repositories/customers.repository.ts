import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, count, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import { cursorQuery } from '../../../database/utils/cursor-query.js';
import { randomUUIDv7 } from 'node:crypto';
import type { ListWorkspaceDto } from '../../../common/dtos/workspace-query.request.dto.js';
import {
  RepositoryConflictError,
  RepositoryNotFoundError,
} from '../../../common/errors/repository.error.js';
import { listFilter } from '../../../common/utils/list-filter.js';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { postgresError } from '../../../database/utils/repository-query.js';
import type {
  CustomerInputDto,
  UpdateCustomerDto,
} from '../dtos/customer.request.dto.js';
import type { CustomerReads } from '../interfaces/customer-reads.interface.js';
import { customer } from '../models/customer.schema.js';

@Injectable()
export class CustomersRepository implements CustomerReads {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
  ) {}

  matchingNames(organizationId: string, search: string) {
    return sql`select ${customer.id} from ${customer}
      where ${customer.organizationId} = ${organizationId} and ${customer.name} ilike ${`%${search}%`}`;
  }

  async listByIds(organizationId: string, ids: string[], tx?: AppTransaction) {
    if (!ids.length) return [];
    return repositoryQuery(
      (tx ?? this.db)
        .select()
        .from(customer)
        .where(
          and(
            eq(customer.organizationId, organizationId),
            inArray(customer.id, ids),
          ),
        )
        .orderBy(customer.name, customer.id),
    );
  }

  async lockByIds(tx: AppTransaction, organizationId: string, ids: string[]) {
    if (!ids.length) return [];
    return repositoryQuery(
      tx
        .select()
        .from(customer)
        .where(
          and(
            eq(customer.organizationId, organizationId),
            inArray(customer.id, ids),
          ),
        )
        .orderBy(customer.id)
        .for('share'),
    );
  }

  async list(organizationId: string, input: ListWorkspaceDto) {
    const window = this.pagination.window(input);
    const cursor = cursorQuery(customer.id, window);
    const where = and(
      eq(customer.organizationId, organizationId),
      listFilter(input.where, {
        name: { column: customer.name },
        email: { column: customer.email },
        archived: { column: customer.archived, boolean: true },
      }),
      input.status === 'all'
        ? undefined
        : eq(customer.archived, input.status === 'archived'),
      input.search
        ? or(
            ilike(customer.name, `%${input.search}%`),
            sql`${customer.name} %> ${input.search}`,
            ilike(customer.email, `%${input.search}%`),
            ilike(customer.address, `%${input.search}%`),
            ilike(customer.phone, `%${input.search}%`),
          )
        : undefined,
    );
    const [data, [total]] = await Promise.all([
      repositoryQuery(
        this.db
          .select()
          .from(customer)
          .where(and(where, cursor.predicate))
          .orderBy(cursor.order)
          .limit(window.limit + 1),
      ),
      repositoryQuery(
        this.db.select({ value: count() }).from(customer).where(where),
      ),
    ]);
    return this.pagination.createResponse(data, window, total.value);
  }

  async require(organizationId: string, id: string) {
    const value = await repositoryQuery(
      this.db.query.customer.findFirst({
        where: and(
          eq(customer.organizationId, organizationId),
          eq(customer.id, id),
        ),
      }),
    );
    if (!value) throw new RepositoryNotFoundError();
    return value;
  }

  async identity<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (postgresError(error)?.code === '23505')
        throw new RepositoryConflictError(
          'A customer with this name and phone already exists.',
          { cause: error },
        );
      throw error;
    }
  }

  create(
    organizationId: string,
    input: CustomerInputDto,
    transaction?: AppTransaction,
  ) {
    return this.identity(async () => {
      const [row] = await repositoryQuery(
        (transaction ?? this.db)
          .insert(customer)
          .values({
            id: randomUUIDv7(),
            organizationId,
            name: input.name.trim(),
            email: (input.email || '').trim(),
            phone: input.phone?.trim() || '',
            address: input.address || '',
            type: input.type || 'person',
            vatId: input.vatId || '',
          })
          .onConflictDoUpdate({
            target: [
              customer.organizationId,
              customer.normalizedName,
              customer.normalizedPhone,
            ],
            set: {
              email: input.email?.trim(),
              address: input.address,
              type: input.type,
              vatId: input.vatId,
              version: sql`${customer.version} + 1`,
            },
          })
          .returning(),
      );
      return row;
    });
  }

  lockVersions(tx: AppTransaction, organizationId: string, ids: string[]) {
    return repositoryQuery(
      tx
        .select({ id: customer.id, version: customer.version })
        .from(customer)
        .where(
          and(
            eq(customer.organizationId, organizationId),
            inArray(customer.id, ids),
          ),
        )
        .orderBy(customer.id)
        .for('update'),
    );
  }

  async archive(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
    archived: boolean,
  ) {
    const saved = await repositoryQuery(
      tx
        .update(customer)
        .set({
          archived,
          version: sql`${customer.version}+1`,
        })
        .where(
          and(
            eq(customer.organizationId, organizationId),
            inArray(customer.id, ids),
          ),
        )
        .returning(),
    );
    if (saved.length !== ids.length)
      throw new RepositoryConflictError('The customer has changed.');
    return saved;
  }

  async updateCurrent(
    organizationId: string,
    id: string,
    input: UpdateCustomerDto,
  ) {
    return this.identity(async () => {
      const [row] = await repositoryQuery(
        this.db
          .update(customer)
          .set({
            name: input.name?.trim(),
            email: input.email?.trim(),
            phone: input.phone?.trim(),
            address: input.address,
            type: input.type,
            vatId: input.vatId,
            version: sql`${customer.version}+1`,
          })
          .where(
            and(
              eq(customer.organizationId, organizationId),
              eq(customer.id, id),
              eq(customer.version, input.version),
            ),
          )
          .returning(),
      );
      if (!row)
        throw new RepositoryConflictError(
          'The customer has changed. Reload before saving.',
        );
      return row;
    });
  }

  async deleteCurrent(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
  ) {
    try {
      const deleted = await repositoryQuery(
        tx
          .delete(customer)
          .where(
            and(
              eq(customer.organizationId, organizationId),
              inArray(customer.id, ids),
            ),
          )
          .returning({ id: customer.id }),
      );
      if (deleted.length !== ids.length)
        throw new RepositoryConflictError('The customer has changed.');
    } catch (error) {
      if (postgresError(error)?.code === '23503')
        throw new RepositoryConflictError(
          'This customer has projects or quotes. Archive it instead.',
          { cause: error },
        );
      throw error;
    }
  }
}
