import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { UnitOfWork } from '../interfaces/unit-of-work.interface.js';
import type { AppDatabase, AppTransaction } from '../types/database.types.js';
import { repositoryQuery } from '../utils/repository-query.js';

@Injectable()
export class DrizzleUnitOfWork implements UnitOfWork {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

  run<T>(operation: (transaction: AppTransaction) => Promise<T>): Promise<T> {
    return repositoryQuery(this.db.transaction(operation));
  }
}
