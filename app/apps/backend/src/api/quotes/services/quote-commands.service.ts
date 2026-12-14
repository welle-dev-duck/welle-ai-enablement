import { QuotesRepository } from '../repositories/quotes.repository.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { Inject, Injectable } from '@nestjs/common';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import {
  PROJECT_COMMANDS,
  PROJECT_AUDIT,
} from '../../projects/projects.tokens.js';
import type { ProjectCommands } from '../../projects/interfaces/project-commands.interface.js';
import type { ProjectAudit } from '../../projects/interfaces/project-audit.interface.js';
import { CUSTOMER_READS } from '../../customers/customers.tokens.js';
import type { CustomerReads } from '../../customers/interfaces/customer-reads.interface.js';
import { ProjectAuditAction } from '../../projects/types/project-audit.types.js';
import { changeRecipientSnapshot } from '../domain/change-recipient-snapshot.js';
import { decideQuoteEdit } from '../domain/edit-quote.js';
import type {
  MoveQuoteDto,
  PatchRecipientDto,
} from '../dtos/quote.request.dto.js';
import type { QuoteEditResult } from '../types/quote-edit-result.types.js';
import type {
  QuoteEditChanges,
  QuoteEditPatch,
} from '../types/quote-edit.types.js';
import type { QuoteRecord } from '../types/quote-record.types.js';
import {
  lockProjectChange,
  lockQuoteForWrite,
} from '../utils/quote-transactions.js';

@Injectable()
export class QuoteCommandsService {
  constructor(
    private readonly repository: QuotesRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
    @Inject(PROJECT_COMMANDS) private readonly projects: ProjectCommands,
    @Inject(CUSTOMER_READS) private readonly customerReads: CustomerReads,
    @Inject(PROJECT_AUDIT) private readonly audit: ProjectAudit,
  ) {}

  edit(
    actor: OrganizationActor,
    id: string,
    version: number,
    patch: QuoteEditPatch,
  ): Promise<QuoteEditResult> {
    return this.unitOfWork.run(async (tx) => {
      const current = await lockQuoteForWrite(
        this.repository,
        tx,
        this.projects,
        actor.organizationId,
        id,
        version,
      );
      const decision = decideQuoteEdit(current, patch);
      if (!decision.ok) return decision;

      const saved = await this.saveUpdate(tx, actor, current, decision.changes);
      return { ok: true, quote: saved };
    });
  }

  changeRecipient(
    actor: OrganizationActor,
    id: string,
    patch: PatchRecipientDto,
  ) {
    return this.unitOfWork.run(async (tx) => {
      const current = await lockQuoteForWrite(
        this.repository,
        tx,
        this.projects,
        actor.organizationId,
        id,
        patch.version,
      );
      const changes = changeRecipientSnapshot(
        current.recipient,
        current.projectId,
        patch,
      );
      return this.saveUpdate(tx, actor, current, changes, {
        recipientAdopted: false,
      });
    });
  }

  move(actor: OrganizationActor, id: string, input: MoveQuoteDto) {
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
          sourceMayBeStandalone: false,
        },
        this.customerReads,
      );
      if (destination.id === row.projectId) return row;
      if (row.customerId)
        await this.projects.addParticipant(
          tx,
          actor.organizationId,
          destination.id,
          row.customerId,
        );
      const saved = await this.repository.update(tx, actor.organizationId, id, {
        projectId: destination.id,
        version: row.version + 1,
        updatedAt: new Date(),
      });
      await this.projects.revise(tx, actor.organizationId, [
        row.projectId!,
        destination.id,
      ]);
      await this.projects.reassignQuoteWork(
        tx,
        actor.organizationId,
        id,
        destination.id,
      );
      await this.audit.record(
        tx,
        actor,
        ProjectAuditAction.QUOTE_MOVED,
        destination.id,
        id,
        { fromProjectId: row.projectId },
      );
      return saved;
    });
  }

  private async saveUpdate(
    tx: AppTransaction,
    actor: OrganizationActor,
    current: Pick<QuoteRecord, 'id' | 'projectId' | 'version'>,
    changes: Partial<QuoteEditChanges & Pick<QuoteRecord, 'basis'>>,
    metadata?: Record<string, string | boolean | null>,
  ) {
    const saved = await this.repository.update(
      tx,
      actor.organizationId,
      current.id,
      {
        ...changes,
        version: current.version + 1,
        updatedAt: new Date(),
      },
    );
    await this.audit.record(
      tx,
      actor,
      ProjectAuditAction.QUOTE_UPDATED,
      current.projectId,
      current.id,
      metadata,
    );
    return saved;
  }
}
