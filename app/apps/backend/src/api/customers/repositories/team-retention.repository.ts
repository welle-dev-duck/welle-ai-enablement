import { eq } from 'drizzle-orm';
import type { TeamRetentionCheck } from '../../../common/types/team-retention.types.js';
import { customer } from '../models/customer.schema.js';
export const retainCustomers: TeamRetentionCheck = async (tx, teamId) => {
  if (
    (
      await tx
        .select({ id: customer.id })
        .from(customer)
        .where(eq(customer.organizationId, teamId))
        .limit(1)
    ).length
  )
    return true;
  return false;
};
