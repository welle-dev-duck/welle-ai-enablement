import { RepositoryConflictError } from '../../../common/errors/repository.error.js';
import {
  ServiceConflictError,
  ServiceNotFoundError,
  ServiceValidationError,
  ServiceGoneError,
} from '../../../common/errors/service.error.js';
import { PublicationsRepository } from '../repositories/publications.repository.js';
import { QuotesRepository } from '../repositories/quotes.repository.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createHash,
  createHmac,
  randomUUIDv7,
  timingSafeEqual,
} from 'node:crypto';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import type { TransactionalEmailNotifier } from '../../../notifications/interfaces/transactional-email-notifier.interface.js';
import { TRANSACTIONAL_EMAIL_NOTIFIER } from '../../../notifications/notifications.tokens.js';
import type { ProjectAudit } from '../../projects/interfaces/project-audit.interface.js';
import type { ProjectCommands } from '../../projects/interfaces/project-commands.interface.js';
import {
  PROJECT_AUDIT,
  PROJECT_COMMANDS,
} from '../../projects/projects.tokens.js';
import {
  AuditActorKind,
  ProjectAuditAction,
} from '../../projects/types/project-audit.types.js';
import type {
  PublicDecisionDto,
  PublishQuoteDto,
} from '../dtos/publication.request.dto.js';
import type {
  PublicationDecisionResponseDto,
  PublicationResponseDto,
  PublicOfferResponseDto,
} from '../dtos/publication.response.dto.js';
import {
  DecisionOutcome,
  PublicationCredentials,
  PublicationState,
  type PublicationRecord,
} from '../types/publication.types.js';
import { QuoteStatus } from '../types/quote.types.js';
import { quoteTotals } from '../utils/quote-totals.js';
import { lockQuoteForWrite } from '../utils/quote-transactions.js';
import { OfferPdfService } from './offer-pdf.service.js';
import { PresentationsService } from './presentations.service.js';
import { BrandingDefaults } from '../../brandings/types/branding.types.js';

@Injectable()
export class PublicationsService {
  constructor(
    private readonly publications: PublicationsRepository,
    private readonly quotes: QuotesRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
    @Inject(PROJECT_COMMANDS) private readonly projects: ProjectCommands,
    @Inject(PROJECT_AUDIT) private readonly audit: ProjectAudit,
    @Inject(TRANSACTIONAL_EMAIL_NOTIFIER)
    private readonly emails: TransactionalEmailNotifier,
    private readonly config: ConfigService,
    private readonly presentations: PresentationsService,
    private readonly pdf: OfferPdfService,
  ) {}

  async list(organizationId: string, id: string) {
    if (!(await this.quotes.exists(organizationId, id)))
      throw new ServiceNotFoundError();
    const rows = await this.publications.list(organizationId, id);
    return rows.map((row) => this.response(row));
  }

  async publish(actor: OrganizationActor, id: string, input: PublishQuoteDto) {
    const { organizationId } = actor;
    const existing = await this.publications.findVersion(
      organizationId,
      id,
      input.version,
    );
    if (existing) return this.response(existing);
    const initial = await this.quotes.require(organizationId, id);
    const projectId = initial.projectId;
    if (initial.version !== input.version)
      throw new ServiceConflictError(
        'Save or reload the current offer before publishing.',
      );
    if (
      initial.status !== QuoteStatus.PREPARED ||
      !projectId ||
      !initial.title.trim() ||
      !initial.recipient?.name.trim() ||
      !initial.recipient.address.trim() ||
      !quoteTotals(initial.lines).complete
    ) {
      throw new ServiceValidationError(
        'Prepare the offer and complete its recipient and positions first.',
      );
    }

    const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;
    if (expiresAt && expiresAt <= new Date())
      throw new ServiceValidationError('Choose a future expiry or no expiry.');
    const {
      logoDataUrl,
      draft: _draft,
      ...evidence
    } = await this.presentations.get(organizationId, id);
    if (expiresAt) evidence.validUntil = expiresAt.toISOString();
    const { name, address, postalCode, city, country } = evidence.business;
    if (
      ![name, address, postalCode, city, country].every((field) => field.trim())
    )
      throw new ServiceValidationError(
        'Complete the business address before publishing.',
      );
    const pdf = await this.pdf.render({
      ...evidence,
      logoDataUrl,
      draft: false,
    });

    try {
      return await this.unitOfWork.run(async (tx) => {
        const row = await lockQuoteForWrite(
          this.quotes,
          tx,
          this.projects,
          organizationId,
          id,
          input.version,
        );
        if (expiresAt && expiresAt <= new Date())
          throw new ServiceValidationError('Choose a future expiry.');
        await this.publications.supersede(tx, organizationId, id);
        const issued = await this.publications.insert(tx, {
          id: randomUUIDv7(),
          organizationId,
          quoteId: id,
          version: row.version,
          fingerprint: createHash('sha256')
            .update(JSON.stringify(evidence))
            .digest('hex'),
          evidence,
          pdf: Buffer.from(pdf).toString('base64'),
          logoData: logoDataUrl,
          expiresAt,
        });
        await this.quotes.update(tx, organizationId, id, {
          activePublicationId: issued.id,
          reviewed: true,
          status: QuoteStatus.PUBLISHED,
          version: row.version + 1,
          updatedAt: new Date(),
        });
        await this.projects.revise(tx, organizationId, [projectId]);
        await this.audit.record(
          tx,
          actor,
          ProjectAuditAction.OFFER_PUBLISHED,
          row.projectId,
          id,
          {},
          issued.id,
        );
        return this.response(issued);
      });
    } catch (error) {
      if (
        error instanceof ServiceConflictError ||
        error instanceof RepositoryConflictError
      ) {
        const issued = await this.publications.findVersion(
          organizationId,
          id,
          input.version,
        );
        if (issued) return this.response(issued);
      }
      throw error;
    }
  }

  async revoke(
    actor: OrganizationActor,
    id: string,
    publicationId: string,
    version: number,
  ) {
    return this.unitOfWork.run(async (tx) => {
      const { organizationId } = actor;
      const row = await this.quotes.lock(tx, organizationId, id);
      if (!row) throw new ServiceNotFoundError();
      const issued = await this.publications.find(
        tx,
        organizationId,
        id,
        publicationId,
      );
      if (!issued) throw new ServiceNotFoundError();
      if (issued.revokedAt) return this.response(issued);
      if (row.version !== version)
        throw new ServiceConflictError(
          'Reload the offer before revoking its link.',
        );
      const revoked = await this.publications.revoke(
        tx,
        organizationId,
        id,
        publicationId,
      );
      if (row.activePublicationId === issued.id) {
        await this.quotes.update(tx, organizationId, id, {
          activePublicationId: null,
          status: QuoteStatus.PREPARED,
          version: row.version + 1,
          updatedAt: new Date(),
        });
      }
      await this.audit.record(
        tx,
        actor,
        ProjectAuditAction.OFFER_REVOKED,
        row.projectId,
        id,
        {},
        issued.id,
      );
      return this.response(revoked);
    });
  }

  async view(id: string, credential?: string): Promise<PublicOfferResponseDto> {
    const row = await this.resolve(id, credential);
    return {
      id: row.id,
      version: row.version,
      document: {
        ...row.evidence,
        branding: {
          ...row.evidence.branding,
          layout:
            row.evidence.branding.layout ?? BrandingDefaults.documentLayout,
        },
        logoDataUrl: row.logoData,
        draft: false,
      },
      decision: this.receipt(row),
    };
  }

  async download(id: string, credential?: string) {
    const row = await this.resolve(id, credential);
    return Buffer.from(row.pdf, 'base64');
  }

  async decide(
    id: string,
    credential: string | undefined,
    input: PublicDecisionDto,
  ) {
    const before = await this.resolve(id, credential);
    return this.unitOfWork.run(async (tx) => {
      const { organizationId, quoteId } = before;
      const current = await this.quotes.lock(tx, organizationId, quoteId);
      const row = this.requireAvailable(
        await this.publications.find(tx, organizationId, quoteId, id),
      );
      if (current?.activePublicationId !== id)
        throw new ServiceGoneError('This offer link is no longer available.');
      const receipt = this.receipt(row);
      const decisionReason = input.reason?.trim() || null;
      if (receipt) {
        if (
          receipt.outcome !== input.outcome ||
          receipt.name !== input.name ||
          receipt.reason !== decisionReason
        )
          throw new ServiceConflictError('This offer already has a response.');
        return receipt;
      }
      const saved = {
        decision: input.outcome,
        signerName: input.name,
        decisionReason,
        decidedAt: new Date(),
        decisionId: randomUUIDv7(),
      };
      await this.publications.decide(tx, organizationId, quoteId, id, saved);
      await this.audit.record(
        tx,
        { organizationId, userId: null, actorKind: AuditActorKind.CUSTOMER },
        ProjectAuditAction.OFFER_DECIDED,
        current.projectId,
        quoteId,
        { outcome: input.outcome },
        id,
      );
      const { title, language, recipient, business } = row.evidence;
      const accepted = saved.decision === DecisionOutcome.ACCEPT;
      const label =
        language === 'de'
          ? accepted
            ? 'Angebot angenommen'
            : 'Angebot abgelehnt'
          : accepted
            ? 'Offer accepted'
            : 'Offer declined';
      for (const to of new Set(
        [recipient.email, business.email].filter(Boolean),
      )) {
        await this.emails.stage(tx, {
          to,
          subject: `${label}: ${title}`,
          text: [
            title,
            label,
            saved.signerName,
            saved.decidedAt.toISOString(),
            saved.decisionId,
            decisionReason,
          ]
            .filter(Boolean)
            .join('\n'),
          correlation_id: saved.decisionId,
        });
      }
      return this.receipt(saved);
    });
  }

  private async resolve(id: string, credential?: string) {
    if (
      !credential ||
      !/^[a-f0-9]{64}$/.test(credential) ||
      !Object.values(PublicationCredentials).some((context) =>
        timingSafeEqual(
          Buffer.from(credential, 'hex'),
          Buffer.from(this.signature(id, context), 'hex'),
        ),
      )
    ) {
      throw new ServiceNotFoundError('This offer link is unavailable.');
    }
    return this.requireAvailable(await this.publications.findPublic(id));
  }

  private requireAvailable(row: PublicationRecord | undefined) {
    if (!row) throw new ServiceNotFoundError('This offer link is unavailable.');
    if (
      row.revokedAt ||
      row.supersededAt ||
      (row.expiresAt && row.expiresAt <= new Date())
    )
      throw new ServiceGoneError({
        message: 'This offer link is no longer available.',
        language: row.evidence.language,
      });
    return row;
  }

  private signature(
    id: string,
    context: string = PublicationCredentials.CONTEXT,
  ) {
    return createHmac(
      'sha256',
      this.config.getOrThrow<string>('BETTER_AUTH_SECRET'),
    )
      .update(`${context}:${id}`)
      .digest('hex');
  }

  private receipt(
    row: Pick<
      PublicationRecord,
      'decision' | 'decisionId' | 'decidedAt' | 'signerName' | 'decisionReason'
    >,
  ): PublicationDecisionResponseDto | null {
    if (!row.decision || !row.decisionId || !row.decidedAt || !row.signerName)
      return null;
    return {
      id: row.decisionId,
      outcome: row.decision,
      name: row.signerName,
      reason: row.decisionReason,
      decidedAt: row.decidedAt.toISOString(),
    };
  }

  private response(
    row: Omit<PublicationRecord, 'evidence' | 'logoData' | 'pdf'>,
  ): PublicationResponseDto {
    const decision = this.receipt(row);
    let state: PublicationState = PublicationState.AVAILABLE;
    if (row.revokedAt) state = PublicationState.REVOKED;
    else if (row.supersededAt) state = PublicationState.SUPERSEDED;
    else if (row.expiresAt && row.expiresAt <= new Date())
      state = PublicationState.EXPIRED;
    else if (decision)
      state =
        decision.outcome === DecisionOutcome.ACCEPT
          ? PublicationState.ACCEPTED
          : PublicationState.DECLINED;
    const web = this.config.getOrThrow<string>('WEB_URL').replace(/\/$/, '');
    return {
      id: row.id,
      quoteId: row.quoteId,
      version: row.version,
      state,
      decision,
      createdAt: row.createdAt.toISOString(),
      expiresAt: row.expiresAt?.toISOString() ?? null,
      url: `${web}/q/${row.id}#${this.signature(row.id)}`,
    };
  }
}
