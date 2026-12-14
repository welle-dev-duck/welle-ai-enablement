import {
  ServiceConflictError,
  ServiceNotFoundError,
  ServiceValidationError,
  ServiceForbiddenError,
  ServiceGoneError,
} from '../../../common/errors/service.error.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { QuotesRepository } from '../repositories/quotes.repository.js';
import type { QuoteRecord } from '../types/quote-record.types.js';
import { DefaultQuoteUnit } from '../types/quote.types.js';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomUUIDv7, timingSafeEqual } from 'node:crypto';
import { type OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import type { BulkSelectionDto } from '../../../common/dtos/bulk.request.dto.js';
import {
  assertBulkCurrent,
  bulkIds,
} from '../../../common/utils/bulk-selection.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import {
  PROJECT_COMMANDS,
  PROJECT_AUDIT,
} from '../../projects/projects.tokens.js';
import type { ProjectCommands } from '../../projects/interfaces/project-commands.interface.js';
import type { ProjectAudit } from '../../projects/interfaces/project-audit.interface.js';
import { CUSTOMER_READS } from '../../customers/customers.tokens.js';
import type { CustomerReads } from '../../customers/interfaces/customer-reads.interface.js';
import { CUSTOMER_COMMANDS } from '../../customers/customers.tokens.js';
import type { CustomerCommands } from '../../customers/interfaces/customer-commands.interface.js';
import { PROJECT_READS } from '../../projects/projects.tokens.js';
import type { ProjectReads } from '../../projects/interfaces/project-reads.interface.js';
import { ORGANIZATION_QUOTE_DEFAULTS } from '../../organizations/organizations.tokens.js';
import type { OrganizationQuoteDefaults } from '../../organizations/interfaces/organization-quote-defaults.interface.js';
import { ProjectAuditAction } from '../../projects/types/project-audit.types.js';
import type { CaptureIntentResponseDto } from '../dtos/capture.response.dto.js';
import type {
  CreateQuoteDto,
  MoveQuoteDto,
  SaveOfferAssociationDto,
  QuoteQueryDto,
} from '../dtos/quote.request.dto.js';
import type { QuoteDocumentReader } from '../interfaces/quote-document.interface.js';
import { CaptureCredentials } from '../types/capture.types.js';
import type { QuoteDocument } from '../types/presentation.types.js';
import { QuoteStatus } from '../types/quote.types.js';
import { snapshotBasisPosition } from '../utils/basis-position.js';
import {
  lockProjectChange,
  lockQuoteAfterProjects,
  lockQuoteForWrite,
} from '../utils/quote-transactions.js';

@Injectable()
export class QuotesService implements QuoteDocumentReader {
  constructor(
    private readonly repository: QuotesRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
    @Inject(ORGANIZATION_QUOTE_DEFAULTS)
    private readonly business: OrganizationQuoteDefaults,
    @Inject(PROJECT_COMMANDS) private readonly projects: ProjectCommands,
    @Inject(PROJECT_READS) private readonly projectReads: ProjectReads,
    @Inject(CUSTOMER_COMMANDS) private readonly customers: CustomerCommands,
    @Inject(CUSTOMER_READS) private readonly customerReads: CustomerReads,
    @Inject(PROJECT_AUDIT) private readonly audit: ProjectAudit,
    private readonly config: ConfigService,
  ) {}

  async get(organizationId: string, id: string) {
    const row = await this.repository.require(organizationId, id);
    const [project] = await this.projectReads.summaries(
      organizationId,
      row.projectId ? [row.projectId] : [],
    );
    return { ...row, project: project ?? null };
  }

  async getDocument(
    organizationId: string,
    id: string,
  ): Promise<QuoteDocument> {
    return this.repository.document(organizationId, id);
  }

  async list(organizationId: string, input: QuoteQueryDto) {
    const { data, pagination } = await this.repository.list(
      organizationId,
      input,
    );
    const projects = await this.projectReads.summaries(organizationId, [
      ...new Set(data.flatMap((row) => (row.projectId ? [row.projectId] : []))),
    ]);
    const byId = new Map(projects.map((row) => [row.id, row]));
    return {
      data: data.map((row) => ({
        ...row,
        project: row.projectId ? (byId.get(row.projectId) ?? null) : null,
      })),
      pagination,
    };
  }

  async dashboard(organizationId: string) {
    const now = new Date();
    const months = Array.from(
      { length: 6 },
      (_, index) =>
        new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1),
        ),
    );
    const rows = await this.repository.dashboardCounts(
      organizationId,
      months[0],
    );
    const byMonth = new Map<string, number>();
    const byStage = new Map<QuoteStatus, number>();
    for (const { status, month, count } of rows) {
      byStage.set(status, (byStage.get(status) ?? 0) + count);
      if (month) byMonth.set(month, (byMonth.get(month) ?? 0) + count);
    }

    return {
      months: months.map((date) => {
        const month = date.toISOString().slice(0, 7);
        return { month, count: byMonth.get(month) ?? 0 };
      }),
      stages: Object.values(QuoteStatus).map((status) => ({
        status,
        count: byStage.get(status) ?? 0,
      })),
    };
  }

  private captureSignature(
    actor: OrganizationActor,
    id: string,
    context: string = CaptureCredentials.CONTEXT,
  ) {
    return createHmac(
      'sha256',
      this.config.getOrThrow<string>('BETTER_AUTH_SECRET'),
    )
      .update(JSON.stringify([context, actor.organizationId, actor.userId, id]))
      .digest('hex');
  }

  async captureIntent(
    actor: OrganizationActor,
  ): Promise<CaptureIntentResponseDto> {
    const profile = await this.business.get(actor.organizationId);
    const id = randomUUIDv7();
    return {
      id,
      credential: this.captureSignature(actor, id),
      language: profile.preferredLanguage,
    };
  }

  create(actor: OrganizationActor, input: CreateQuoteDto) {
    if (Boolean(input.captureId) !== Boolean(input.captureCredential))
      throw new ServiceValidationError(
        'Both capture credentials are required.',
      );
    const { captureId, captureCredential } = input;
    if (captureId && captureCredential) {
      if (
        !/^[a-f0-9]{64}$/.test(captureCredential) ||
        !Object.values(CaptureCredentials).some((context) =>
          timingSafeEqual(
            Buffer.from(captureCredential, 'hex'),
            Buffer.from(
              this.captureSignature(actor, captureId, context),
              'hex',
            ),
          ),
        )
      )
        throw new ServiceForbiddenError(
          'This capture belongs to another workspace or session.',
        );
    }
    return this.unitOfWork.run(async (tx) => {
      // The existing business-profile lock serializes creation within the org.
      const language = await this.business.preferredLanguageForNewQuote(
        tx,
        actor.organizationId,
      );
      if (input.captureId) {
        const existing = await this.repository.find(
          actor.organizationId,
          input.captureId,
          tx,
        );
        if (existing) return existing;
        if (
          await this.audit.quoteWasCreated(
            tx,
            actor.organizationId,
            input.captureId,
          )
        )
          throw new ServiceGoneError(
            'This quote was deleted. Start a new quote.',
          );
      }
      const row = await this.repository.insert(tx, {
        id: input.captureId ?? randomUUIDv7(),
        organizationId: actor.organizationId,
        title: input.title || '',
        description: input.description || '',
        language,
      });
      await this.audit.record(
        tx,
        actor,
        ProjectAuditAction.QUOTE_CREATED,
        null,
        row.id,
      );
      return row;
    });
  }

  async addLine(actor: OrganizationActor, id: string, version: number) {
    const business = await this.business.get(actor.organizationId);
    return this.unitOfWork.run(async (tx) => {
      const row = await lockQuoteForWrite(
        this.repository,
        tx,
        this.projects,
        actor.organizationId,
        id,
        version,
      );
      if (row.lines.length >= 200)
        throw new ServiceValidationError(
          'A quote supports up to 200 positions.',
        );
      const saved = await this.repository.update(tx, actor.organizationId, id, {
        lines: [
          ...row.lines,
          {
            id: randomUUIDv7(),
            description: '',
            specification: '',
            quantity: null,
            unit: DefaultQuoteUnit,
            unitPrice: null,
            vatRate: business.defaultVatRate,
            confirmed: false,
            internalNotes: '',
          },
        ],
        reviewed: false,
        version: row.version + 1,
        updatedAt: new Date(),
      });
      await this.audit.record(
        tx,
        actor,
        ProjectAuditAction.QUOTE_UPDATED,
        row.projectId,
        id,
      );
      return saved;
    });
  }

  delete(actor: OrganizationActor, id: string, version: number) {
    return this.unitOfWork.run(async (tx) => {
      const row = await lockQuoteForWrite(
        this.repository,
        tx,
        this.projects,
        actor.organizationId,
        id,
        version,
      );
      const [removed] = await this.removeLocked(tx, actor, [row]);
      return removed;
    });
  }

  bulkDelete(actor: OrganizationActor, input: BulkSelectionDto) {
    const ids = bulkIds(input.entries);
    return this.unitOfWork.run(async (tx) => {
      const before = await this.repository.versions(
        tx,
        actor.organizationId,
        ids,
      );
      assertBulkCurrent(before, input.entries);
      const projectByQuote = new Map(
        before.map(({ id, projectId }) => [id, projectId]),
      );
      const parents = await this.projects.lockMany(tx, actor.organizationId, [
        ...new Set(
          before.flatMap(({ projectId }) => (projectId ? [projectId] : [])),
        ),
      ]);
      if (parents.some(({ archived }) => archived))
        throw new ServiceConflictError(
          'Restore the project before deleting its quotes.',
        );
      const rows = await this.repository.versions(
        tx,
        actor.organizationId,
        ids,
        true,
      );
      assertBulkCurrent(rows, input.entries);
      if (
        rows.some(({ id, projectId }) => projectId !== projectByQuote.get(id))
      )
        throw new ServiceConflictError('A selected quote moved. Reload first.');
      await this.removeLocked(tx, actor, rows);
      return { affectedCount: ids.length };
    });
  }

  private async removeLocked(
    tx: AppTransaction,
    actor: OrganizationActor,
    rows: Pick<QuoteRecord, 'id' | 'projectId'>[],
  ) {
    const ids = rows.map(({ id }) => id);
    const links = await this.repository.publicationCounts(
      tx,
      actor.organizationId,
      ids,
    );
    const linkCounts = new Map(
      links.map(({ quoteId, value }) => [quoteId, value]),
    );
    const removed = [];
    for (const { id, projectId } of rows) {
      const shareLinkCount = linkCounts.get(id) ?? 0;
      await this.audit.record(
        tx,
        actor,
        ProjectAuditAction.QUOTE_DELETED,
        projectId,
        id,
        { shareLinkCount },
      );
      removed.push({ id, shareLinkCount });
    }
    await this.projects.cancelQuoteWork(tx, actor.organizationId, ids);
    await this.repository.remove(tx, actor.organizationId, ids);
    const projectIds = [
      ...new Set(
        rows.flatMap(({ projectId }) => (projectId ? [projectId] : [])),
      ),
    ];
    if (projectIds.length)
      await this.projects.revise(tx, actor.organizationId, projectIds);
    return removed;
  }

  prepare(
    actor: OrganizationActor,
    id: string,
    input: SaveOfferAssociationDto,
    allowMove = false,
  ) {
    return this.unitOfWork.run(async (tx) => {
      const before = await this.repository.require(
        actor.organizationId,
        id,
        tx,
      );
      if (
        !allowMove &&
        before.projectId &&
        before.projectId !== input.projectId
      )
        throw new ServiceConflictError(
          'Use the move or duplicate action to change project.',
        );
      if (Boolean(input.projectId) === Boolean(input.newProjectName?.trim()))
        throw new ServiceValidationError(
          'Choose an existing project or enter a new project name.',
        );
      if (input.projectId && input.newProjectSite !== undefined)
        throw new ServiceValidationError(
          'A site can only be entered for a new project.',
        );
      if (input.customerId && input.newCustomer)
        throw new ServiceValidationError(
          'Choose an existing customer or enter a new customer.',
        );
      let project;
      const projectIds = [...new Set([before.projectId, input.projectId])]
        .filter((projectId) => projectId != null)
        .sort();
      for (const projectId of projectIds) {
        const candidate = await this.projects.lock(
          tx,
          actor.organizationId,
          projectId,
        );
        if (candidate.archived)
          throw new ServiceConflictError(
            'Restore the source and destination projects first.',
          );
        if (projectId === input.projectId) project = candidate;
      }
      if (!input.projectId) {
        project = await this.projects.createForQuote(
          tx,
          actor,
          input.newProjectName!.trim(),
          input.newProjectSite?.trim() ?? before.site,
        );
      }
      if (!project || project.archived)
        throw new ServiceConflictError(
          'Restore the project before preparing an offer.',
        );
      // Lock contacts before the quote so contact deletion can clear a link safely.
      const customer = input.newCustomer
        ? await this.customers.create(
            actor.organizationId,
            input.newCustomer,
            tx,
          )
        : input.customerId
          ? (
              await this.customerReads.lockByIds(tx, actor.organizationId, [
                input.customerId,
              ])
            )[0]
          : undefined;
      if (
        (input.customerId || input.newCustomer) &&
        (!customer || customer.archived)
      )
        throw new ServiceNotFoundError('Select an active customer.');
      if (!customer && before.customerId && before.projectId !== project.id)
        await this.customerReads.lockByIds(tx, actor.organizationId, [
          before.customerId,
        ]);
      const row = await lockQuoteAfterProjects(
        this.repository,
        tx,
        actor.organizationId,
        id,
        input.version,
        before.projectId,
      );
      let recipient = row.recipient;
      if (customer) {
        const { name, email, phone, address, vatId } = customer;
        recipient = { name, email, phone, address, vatId };
      }
      if (!recipient?.name.trim())
        throw new ServiceValidationError(
          'Enter recipient details before preparing the offer.',
        );
      const moved = row.projectId !== null && row.projectId !== project.id;
      const participantId =
        customer?.id ?? (row.projectId !== project.id ? row.customerId : null);
      const participantAdded = participantId
        ? await this.projects.addParticipant(
            tx,
            actor.organizationId,
            project.id,
            participantId,
          )
        : false;
      if (row.projectId !== project.id || participantAdded)
        await this.projects.revise(tx, actor.organizationId, [project.id]);
      const saved = await this.repository.update(tx, actor.organizationId, id, {
        projectId: project.id,
        customerId: customer?.id,
        recipient,
        ...(allowMove && row.projectId !== project.id
          ? {
              site: input.newProjectName
                ? project.site
                : project.site || (row.projectId ? '' : row.site),
            }
          : {}),
        status: QuoteStatus.PREPARED,
        version: row.version + 1,
        updatedAt: new Date(),
      });
      if (moved && row.projectId) {
        await this.projects.revise(tx, actor.organizationId, [row.projectId]);
        await this.projects.reassignQuoteWork(
          tx,
          actor.organizationId,
          id,
          project.id,
        );
      }
      await this.audit.record(
        tx,
        actor,
        moved
          ? ProjectAuditAction.QUOTE_MOVED
          : ProjectAuditAction.QUOTE_PREPARED,
        project.id,
        id,
        moved ? { fromProjectId: row.projectId } : undefined,
      );
      return saved;
    });
  }

  duplicate(actor: OrganizationActor, id: string, input: MoveQuoteDto) {
    return this.unitOfWork.run(async (tx) => {
      const { row, destination } = await lockProjectChange(
        this.repository,
        tx,
        this.projects,
        actor.organizationId,
        id,
        {
          projectId: input.projectId,
          version: input.version,
          sourceMayBeStandalone: true,
        },
        this.customerReads,
      );
      if (row.customerId)
        await this.projects.addParticipant(
          tx,
          actor.organizationId,
          destination.id,
          row.customerId,
        );
      const copy = await this.repository.insert(tx, {
        id: randomUUIDv7(),
        organizationId: actor.organizationId,
        title: row.title,
        description: row.description,
        site: destination.site,
        notes: row.notes,
        language: row.language,
        status: QuoteStatus.PREPARED,
        projectId: destination.id,
        customerId: row.customerId,
        recipient: row.recipient,
        lines: row.lines.map((line) => ({
          ...line,
          id: randomUUIDv7(),
          confirmed: false,
          previousQuantity: line.quantity,
          previousUnitPrice: line.unitPrice,
          basisPosition: snapshotBasisPosition(row.title, line),
        })),
        basis: {
          id: row.id,
          title: row.title,
          version: row.version,
          lines: row.lines.map((line) => ({
            id: line.id,
            description: line.description,
            specification: line.specification,
            quantity: line.quantity,
            unit: line.unit,
            unitPrice: line.unitPrice,
            vatRate: line.vatRate,
            confirmed: line.confirmed,
            internalNotes: '',
          })),
        },
      });
      await this.projects.revise(tx, actor.organizationId, [destination.id]);
      await this.audit.record(
        tx,
        actor,
        ProjectAuditAction.QUOTE_CREATED,
        destination.id,
        copy.id,
        { sourceQuoteId: row.id },
      );
      return copy;
    });
  }
}
