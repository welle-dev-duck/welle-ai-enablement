import { eq } from 'drizzle-orm';
import type { TeamRetentionCheck } from '../../../common/types/team-retention.types.js';
import { quote, publication } from '../models/quote.schema.js';
export const retainQuotes: TeamRetentionCheck = async (tx, teamId) => {
  if (
    (
      await tx
        .select({ id: quote.id })
        .from(quote)
        .where(eq(quote.organizationId, teamId))
        .limit(1)
    ).length
  )
    return true;
  if (
    (
      await tx
        .select({ id: publication.id })
        .from(publication)
        .where(eq(publication.organizationId, teamId))
        .limit(1)
    ).length
  )
    return true;
  return false;
};
