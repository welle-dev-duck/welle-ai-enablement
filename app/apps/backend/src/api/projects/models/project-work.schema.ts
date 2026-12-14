import { index, pgTable, text } from 'drizzle-orm/pg-core';
import { workOutbox } from '../../../queue/models/outbox.schema.js';
import { project } from './project.schema.js';
import { quote } from '../../quotes/models/quote.schema.js';

export const estimatingWork = pgTable(
  'estimating_work',
  {
    outboxId: text('outbox_id')
      .primaryKey()
      .references(() => workOutbox.id, { onDelete: 'cascade' }),
    projectId: text('project_id').references(() => project.id, {
      onDelete: 'cascade',
    }),
    quoteId: text('quote_id').references(() => quote.id, {
      onDelete: 'cascade',
    }),
  },
  (t) => [
    index('estimating_work_project_idx').on(t.projectId),
    index('estimating_work_quote_idx').on(t.quoteId),
  ],
);
