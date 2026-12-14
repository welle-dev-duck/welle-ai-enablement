import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type { ProjectRecord } from '../types/project-record.types.js';

export interface ProjectCommands {
  lock(
    tx: AppTransaction,
    organizationId: string,
    id: string,
  ): Promise<ProjectRecord>;
  lockMany(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
  ): Promise<ProjectRecord[]>;
  createForQuote(
    tx: AppTransaction,
    actor: OrganizationActor,
    name: string,
    site: string,
  ): Promise<ProjectRecord>;
  addParticipant(
    tx: AppTransaction,
    organizationId: string,
    projectId: string,
    customerId: string,
  ): Promise<boolean>;
  revise(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
  ): Promise<void>;
  reassignQuoteWork(
    tx: AppTransaction,
    organizationId: string,
    quoteId: string,
    projectId: string,
  ): Promise<void>;
  cancelQuoteWork(
    tx: AppTransaction,
    organizationId: string,
    quoteIds: string[],
  ): Promise<void>;
}
