import { boolean, pgTable, text, integer, jsonb } from 'drizzle-orm/pg-core';
import type { PilotCourse } from '../types/course.types.js';

export const catalogCourse = pgTable('catalog_course', {
  id: text('id').primaryKey(),
  listed: boolean('listed').notNull().default(true),
  priceOverride: integer('price_override'),
  offerRevision: integer('offer_revision').notNull().default(0),
});
export const catalogRevision = pgTable('catalog_revision', {
  id: text('id').primaryKey(),
  version: integer('version').notNull().unique(),
  courses: jsonb('courses')
    .$type<Array<PilotCourse & { learningVersion?: number }>>()
    .notNull(),
});
