import { DrizzleQueryError } from 'drizzle-orm';
import { DatabaseError } from 'pg';
import {
  RepositoryConflictError,
  RepositoryError,
} from '../../common/errors/repository.error.js';

export function postgresError(error: unknown): DatabaseError | undefined {
  if (error instanceof DatabaseError) return error;
  if (error instanceof DrizzleQueryError || error instanceof RepositoryError)
    return postgresError(error.cause);
}

export async function repositoryQuery<T>(query: PromiseLike<T>): Promise<T> {
  try {
    return await query;
  } catch (error) {
    const cause = postgresError(error);
    if (cause?.code === '23505' || cause?.code === '23503')
      throw new RepositoryConflictError('Conflict', { cause: error });
    if (cause || error instanceof DrizzleQueryError)
      throw new RepositoryError(undefined, { cause: error });
    throw error;
  }
}
