import {
  ServiceConflictError,
  ServiceNotFoundError,
} from '../../../common/errors/service.error.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { ProjectsRepository } from '../repositories/projects.repository.js';
import { Inject, Injectable } from '@nestjs/common';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import type {
  BulkArchiveDto,
  BulkSelectionDto,
} from '../../../common/dtos/bulk.request.dto.js';
import type { ArchiveDto } from '../../../common/dtos/version.request.dto.js';
import type { ListWorkspaceDto } from '../../../common/dtos/workspace-query.request.dto.js';
import {
  assertBulkCurrent,
  bulkIds,
} from '../../../common/utils/bulk-selection.js';
import { CUSTOMER_READS } from '../../customers/customers.tokens.js';
import type { CustomerReads } from '../../customers/interfaces/customer-reads.interface.js';
import { QUOTE_PROJECT_READS } from '../../quotes/quotes.tokens.js';
import type { QuoteProjectReads } from '../../quotes/interfaces/quote-project-reads.interface.js';
import { OUTBOX_CANCELLATION } from '../../../queue/queue.tokens.js';
import type { OutboxCancellation } from '../../../queue/interfaces/outbox-cancellation.interface.js';
import type { ProjectCommands } from '../interfaces/project-commands.interface.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type {
  ProjectInputDto,
  ProjectQueryDto,
  UpdateProjectDto,
} from '../dtos/project.request.dto.js';
import type { CustomerRecord } from '../../customers/types/customer-record.types.js';
import { ProjectAuditAction } from '../types/project-audit.types.js';
import type {
  ProjectRecord,
  ProjectView,
} from '../types/project-record.types.js';
import { ProjectAuditRepository } from '../repositories/project-audit.repository.js';

@Injectable()
export class ProjectsService implements ProjectCommands {
  constructor(
    private readonly repository: ProjectsRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
    private readonly audit: ProjectAuditRepository,
    @Inject(CUSTOMER_READS) private readonly customers: CustomerReads,
    @Inject(QUOTE_PROJECT_READS) private readonly quotes: QuoteProjectReads,
    @Inject(OUTBOX_CANCELLATION) private readonly outbox: OutboxCancellation,
  ) {}

  async list(organizationId: string, input: ProjectQueryDto) {
    const { data, pagination } = await this.repository.list(
      organizationId,
      input,
    );
    const [customers, counts] = await Promise.all([
      this.hydrateParticipants(
        organizationId,
        data.flatMap(({ id, customerIds }) =>
          customerIds.map((customerId) => ({ projectId: id, customerId })),
        ),
      ),
      this.quotes.counts(
        organizationId,
        data.map(({ id }) => id),
      ),
    ]);
    const countByProject = new Map(
      counts.map(({ projectId, value }) => [projectId, value]),
    );
    return {
      data: data.map(({ customerIds: _customerIds, ...row }) => ({
        ...row,
        customers: customers.get(row.id) ?? [],
        quoteCount: countByProject.get(row.id) ?? 0,
      })),
      pagination,
    };
  }

  async get(organizationId: string, id: string) {
    const row = await this.repository.require(organizationId, id);
    return this.view(row);
  }

  async lock(transaction: AppTransaction, organizationId: string, id: string) {
    return this.repository.lock(transaction, organizationId, id);
  }

  async lockMany(tx: AppTransaction, organizationId: string, ids: string[]) {
    return this.repository.lockMany(tx, organizationId, ids);
  }

  async createForQuote(
    tx: AppTransaction,
    actor: OrganizationActor,
    name: string,
    site: string,
  ) {
    const row = await this.repository.insert(
      tx,
      actor.organizationId,
      name,
      site,
    );
    await this.audit.record(
      tx,
      actor,
      ProjectAuditAction.PROJECT_CREATED,
      row.id,
    );
    return row;
  }

  async addParticipant(
    tx: AppTransaction,
    organizationId: string,
    projectId: string,
    customerId: string,
  ) {
    return this.repository.addParticipant(
      tx,
      organizationId,
      projectId,
      customerId,
    );
  }

  async revise(tx: AppTransaction, organizationId: string, ids: string[]) {
    return this.repository.revise(tx, organizationId, ids);
  }

  async reassignQuoteWork(
    tx: AppTransaction,
    organizationId: string,
    quoteId: string,
    projectId: string,
  ) {
    return this.repository.reassignQuoteWork(
      tx,
      organizationId,
      quoteId,
      projectId,
    );
  }

  cancelQuoteWork(
    tx: AppTransaction,
    organizationId: string,
    quoteIds: string[],
  ) {
    return this.cancelWork(tx, organizationId, [], quoteIds);
  }

  private async cancelWork(
    tx: AppTransaction,
    organizationId: string,
    projectIds: string[],
    quoteIds: string[],
  ) {
    if (!projectIds.length && !quoteIds.length) return;
    const outboxIds = await this.repository.linkedWork(
      tx,
      organizationId,
      projectIds,
      quoteIds,
    );
    await this.outbox.remove(tx, outboxIds);
  }

  private async participants(
    organizationId: string,
    projectIds: string[],
    tx?: AppTransaction,
  ) {
    const rows = await this.repository.participants(
      organizationId,
      projectIds,
      tx,
    );
    return this.hydrateParticipants(organizationId, rows, tx);
  }

  private async hydrateParticipants(
    organizationId: string,
    rows: { projectId: string; customerId: string }[],
    tx?: AppTransaction,
  ) {
    const result = new Map<string, CustomerRecord[]>();
    if (!rows.length) return result;
    const byCustomer = new Map<string, string[]>();
    for (const { customerId, projectId } of rows) {
      const ids = byCustomer.get(customerId) ?? [];
      ids.push(projectId);
      byCustomer.set(customerId, ids);
    }
    const customers = await this.customers.listByIds(
      organizationId,
      [...byCustomer.keys()],
      tx,
    );
    for (const customer of customers)
      for (const projectId of byCustomer.get(customer.id) ?? []) {
        const participants = result.get(projectId) ?? [];
        participants.push(customer);
        result.set(projectId, participants);
      }
    return result;
  }

  private async setCustomers(
    tx: AppTransaction,
    organizationId: string,
    projectId: string,
    ids: string[],
  ) {
    const previous = await this.repository.projectParticipants(
      tx,
      organizationId,
      projectId,
    );
    const customers = await this.customers.lockByIds(tx, organizationId, ids);
    if (customers.length !== ids.length)
      throw new ServiceNotFoundError('Customer not found.');
    if (
      customers.some(
        (customer) =>
          customer.archived &&
          !previous.some((link) => link.customerId === customer.id),
      )
    )
      throw new ServiceConflictError('Choose active customers.');
    await this.repository.replaceParticipants(
      tx,
      organizationId,
      projectId,
      ids,
    );
  }

  async create(actor: OrganizationActor, input: ProjectInputDto) {
    return this.unitOfWork.run(async (tx) => {
      const row = await this.repository.insert(
        tx,
        actor.organizationId,
        input.name.trim(),
        input.site || '',
      );
      await this.setCustomers(
        tx,
        actor.organizationId,
        row.id,
        input.customerIds || [],
      );
      await this.audit.record(
        tx,
        actor,
        ProjectAuditAction.PROJECT_CREATED,
        row.id,
      );
      return this.view(row, tx);
    });
  }

  async update(actor: OrganizationActor, id: string, input: UpdateProjectDto) {
    return this.unitOfWork.run(async (tx) => {
      const row = await this.lock(tx, actor.organizationId, id);
      if (row.archived)
        throw new ServiceConflictError('Restore the project before editing.');
      if (row.version !== input.version)
        throw new ServiceConflictError('The project has changed.');
      if (input.customerIds !== undefined)
        await this.setCustomers(
          tx,
          actor.organizationId,
          id,
          input.customerIds,
        );
      const saved = await this.repository.update(tx, actor.organizationId, id, {
        name: input.name?.trim(),
        site: input.site,
        version: row.version + 1,
      });
      await this.audit.record(
        tx,
        actor,
        ProjectAuditAction.PROJECT_UPDATED,
        id,
      );
      return this.view(saved, tx);
    });
  }

  async archive(actor: OrganizationActor, id: string, input: ArchiveDto) {
    return this.unitOfWork.run(async (tx) => {
      const row = await this.lock(tx, actor.organizationId, id);
      if (row.version !== input.version)
        throw new ServiceConflictError('The project has changed.');
      const [saved] = await this.archiveLocked(
        tx,
        actor,
        [row],
        input.archived,
      );
      return this.view(saved, tx);
    });
  }

  bulkArchive(actor: OrganizationActor, input: BulkArchiveDto) {
    const ids = bulkIds(input.entries);
    return this.unitOfWork.run(async (tx) => {
      const rows = await this.lockMany(tx, actor.organizationId, ids);
      assertBulkCurrent(rows, input.entries);
      await this.archiveLocked(tx, actor, rows, input.archived);
      return { affectedCount: ids.length };
    });
  }

  private async archiveLocked(
    tx: AppTransaction,
    actor: OrganizationActor,
    rows: ProjectRecord[],
    archived: boolean,
  ) {
    const saved = await this.repository.archive(
      tx,
      actor.organizationId,
      rows.map(({ id }) => id),
      archived,
    );
    for (const row of rows)
      if (row.archived !== archived)
        await this.audit.record(
          tx,
          actor,
          archived
            ? ProjectAuditAction.PROJECT_ARCHIVED
            : ProjectAuditAction.PROJECT_RESTORED,
          row.id,
        );
    return saved;
  }

  private async view(
    row: ProjectRecord,
    tx?: AppTransaction,
  ): Promise<ProjectView> {
    const customers = await this.participants(row.organizationId, [row.id], tx);
    const [quotes] = await this.quotes.counts(row.organizationId, [row.id], tx);
    return {
      ...row,
      customers: customers.get(row.id) || [],
      quoteCount: quotes?.value ?? 0,
    };
  }

  async delete(actor: OrganizationActor, id: string, version: number) {
    return this.unitOfWork.run(async (transaction) => {
      const row = await this.lock(transaction, actor.organizationId, id);
      if (row.version !== version)
        throw new ServiceConflictError(
          'The project changed. Review deletion counts again.',
        );
      const [removed] = await this.removeLocked(transaction, actor, [id]);
      return removed;
    });
  }

  bulkDelete(actor: OrganizationActor, input: BulkSelectionDto) {
    const ids = bulkIds(input.entries);
    return this.unitOfWork.run(async (tx) => {
      const rows = await this.lockMany(tx, actor.organizationId, ids);
      assertBulkCurrent(rows, input.entries);
      await this.removeLocked(tx, actor, ids);
      return { affectedCount: ids.length };
    });
  }

  private async removeLocked(
    tx: AppTransaction,
    actor: OrganizationActor,
    ids: string[],
  ) {
    const { quotes, links } = await this.quotes.deletionImpact(
      tx,
      actor.organizationId,
      ids,
    );
    await this.cancelWork(
      tx,
      actor.organizationId,
      ids,
      quotes.map(({ id }) => id),
    );
    for (const quote of quotes)
      await this.audit.record(
        tx,
        actor,
        ProjectAuditAction.QUOTE_DELETED,
        quote.projectId,
        quote.id,
        { cascade: true },
      );
    const removed = ids.map((id) => ({
      id,
      quoteCount: quotes.filter((quote) => quote.projectId === id).length,
      shareLinkCount: links.find((link) => link.projectId === id)?.value ?? 0,
    }));
    for (const { id, ...impact } of removed)
      await this.audit.record(
        tx,
        actor,
        ProjectAuditAction.PROJECT_DELETED,
        id,
        null,
        impact,
      );
    await this.repository.remove(tx, actor.organizationId, ids);
    return removed;
  }

  async history(
    organizationId: string,
    input: ListWorkspaceDto,
    projectId?: string,
  ) {
    return this.audit.history(organizationId, input, projectId);
  }

  async statistics(organizationId: string) {
    return this.audit.statistics(organizationId);
  }
}
