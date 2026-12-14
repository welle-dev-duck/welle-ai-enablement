import {
  ServiceConflictError,
  ServiceNotFoundError,
} from '../../../common/errors/service.error.js';
import type { QuotesRepository } from '../repositories/quotes.repository.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type { ProjectCommands } from '../../projects/interfaces/project-commands.interface.js';
import type { CustomerReads } from '../../customers/interfaces/customer-reads.interface.js';
import type { ProjectChangeLockInput } from '../types/quote-edit.types.js';

export async function lockQuoteForWrite(
  repository: Pick<QuotesRepository, 'require' | 'lock'>,
  tx: AppTransaction,
  projects: Pick<ProjectCommands, 'lock'>,
  organizationId: string,
  id: string,
  version: number,
) {
  const before = await repository.require(organizationId, id, tx);
  if (before.projectId) {
    const project = await projects.lock(tx, organizationId, before.projectId);
    if (project.archived) {
      throw new ServiceConflictError(
        'Restore the project before changing its business content.',
      );
    }
  }
  return lockQuoteAfterProjects(
    repository,
    tx,
    organizationId,
    id,
    version,
    before.projectId,
  );
}

export async function lockQuoteAfterProjects(
  repository: Pick<QuotesRepository, 'lock'>,
  tx: AppTransaction,
  organizationId: string,
  id: string,
  version: number,
  projectId: string | null,
) {
  const row = await repository.lock(tx, organizationId, id);
  if (!row) throw new ServiceNotFoundError();
  if (row.projectId !== projectId || row.version !== version) {
    throw new ServiceConflictError(
      'The quote has changed. Reload or resolve your unsaved changes.',
    );
  }
  return row;
}

export async function lockProjectChange(
  repository: Pick<QuotesRepository, 'require' | 'lock'>,
  tx: AppTransaction,
  projects: Pick<ProjectCommands, 'lock'>,
  organizationId: string,
  id: string,
  input: ProjectChangeLockInput,
  customers: Pick<CustomerReads, 'lockByIds'>,
) {
  const before = await repository.require(organizationId, id, tx);
  if (!before.projectId && !input.sourceMayBeStandalone)
    throw new ServiceConflictError('Prepare the quote before moving it.');
  let destination;
  for (const projectId of [
    ...new Set(
      [before.projectId, input.projectId].filter((value): value is string =>
        Boolean(value),
      ),
    ),
  ].sort()) {
    const project = await projects.lock(tx, organizationId, projectId);
    if (project.archived)
      throw new ServiceConflictError(
        'Restore the source and destination projects first.',
      );
    if (projectId === input.projectId) destination = project;
  }
  if (!destination) throw new ServiceNotFoundError();
  if (before.customerId)
    await customers.lockByIds(tx, organizationId, [before.customerId]);
  const row = await lockQuoteAfterProjects(
    repository,
    tx,
    organizationId,
    id,
    input.version,
    before.projectId,
  );
  return { row, destination };
}
