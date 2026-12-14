import type { SQL } from 'drizzle-orm';

export interface MemberActivityContribution {
  /** Select activity rows with the same columns as MemberActivityRow. */
  select(organizationId: string, userId: string): SQL;
}
