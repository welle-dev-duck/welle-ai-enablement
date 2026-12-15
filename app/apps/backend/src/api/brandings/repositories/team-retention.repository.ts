import { eq } from 'drizzle-orm';
import type { TeamRetentionCheck } from '../../../common/types/team-retention.types.js';
import { organizationBranding } from '../models/organization-branding.schema.js';
export const retainBrandings: TeamRetentionCheck = async (tx, teamId) => {
  if (
    (
      await tx
        .select({ id: organizationBranding.id })
        .from(organizationBranding)
        .where(eq(organizationBranding.organizationId, teamId))
        .limit(1)
    ).length
  )
    return true;
  return false;
};
