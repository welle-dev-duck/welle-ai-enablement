import type { AppTransaction } from '../../../database/types/database.types.js';
import type {
  ProjectAuditAction,
  ProjectAuditActor,
} from '../types/project-audit.types.js';

export interface ProjectAudit {
  record(
    tx: AppTransaction,
    actor: ProjectAuditActor,
    action: ProjectAuditAction,
    projectId: string | null,
    quoteId?: string | null,
    metadata?: Record<string, string | number | boolean | null>,
    publicationId?: string | null,
  ): PromiseLike<unknown>;
  quoteWasCreated(
    tx: AppTransaction,
    organizationId: string,
    quoteId: string,
  ): Promise<boolean>;
}
