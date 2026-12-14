import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { AppDatabase } from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { inquiry } from '../models/inquiry.schema.js';

@Injectable()
export class InquiriesRepository {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

  async insert(values: typeof inquiry.$inferInsert) {
    await repositoryQuery(this.db.insert(inquiry).values(values));
  }
}
