import { DrizzleQueryError } from 'drizzle-orm';
import { DatabaseError } from 'pg';
import { describe, expect, it } from 'vitest';
import {
  RepositoryConflictError,
  RepositoryError,
} from '../../common/errors/repository.error.js';
import { ServiceConflictError } from '../../common/errors/service.error.js';
import { postgresError, repositoryQuery } from './repository-query.js';

describe(repositoryQuery.name, () => {
  it('keeps a unique constraint conflict typed and retains the original database cause', async () => {
    const postgres = new DatabaseError('duplicate key details', 0, 'error');
    postgres.code = '23505';
    const failure = new DrizzleQueryError(
      'insert into customer ...',
      [],
      postgres,
    );
    const result = await repositoryQuery(Promise.reject(failure)).catch(
      (error: unknown) => error,
    );

    expect(result).toBeInstanceOf(RepositoryConflictError);
    expect(postgresError(result)).toBe(postgres);
    expect(result).toHaveProperty('message', 'Conflict');
  });

  it('contains unexpected query failures and preserves business errors raised inside a transaction', async () => {
    const failure = new DrizzleQueryError('private query', []);
    await expect(
      repositoryQuery(Promise.reject(failure)),
    ).rejects.toBeInstanceOf(RepositoryError);

    const business = new ServiceConflictError(
      'Reload the record before editing.',
    );
    await expect(repositoryQuery(Promise.reject(business))).rejects.toBe(
      business,
    );
  });
});
