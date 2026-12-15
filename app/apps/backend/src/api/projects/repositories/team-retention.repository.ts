import { eq } from 'drizzle-orm';
import type { TeamRetentionCheck } from '../../../common/types/team-retention.types.js';
import { project } from '../models/project.schema.js';
export const retainProjects: TeamRetentionCheck = async (tx, teamId) => {
  if (
    (
      await tx
        .select({ id: project.id })
        .from(project)
        .where(eq(project.organizationId, teamId))
        .limit(1)
    ).length
  )
    return true;
  return false;
};
