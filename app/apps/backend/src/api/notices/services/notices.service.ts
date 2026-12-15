import type { SendEmailNotificationInput } from '../../../notifications/types/email-notification.types.js';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { courseOrigin } from '../../../config/web-origins.js';
import { NOTICE_RECIPIENTS } from '../../../auth/auth.tokens.js';
import type { AuthAccess } from '../../../auth/interfaces/auth-access.interface.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { TRANSACTIONAL_EMAIL_NOTIFIER } from '../../../notifications/notifications.tokens.js';
import type { TransactionalEmailNotifier } from '../../../notifications/interfaces/transactional-email-notifier.interface.js';
import { CATALOG_READS } from '../../catalog/catalog.tokens.js';
import type { CatalogReads } from '../../catalog/interfaces/catalog-reads.interface.js';
import type { CourseNotices } from '../interfaces/course-notices.interface.js';
import { NoticesRepository } from '../repositories/notices.repository.js';
@Injectable()
export class NoticesService implements CourseNotices {
  constructor(
    private readonly repo: NoticesRepository,
    private readonly config: ConfigService,
    @Inject(TRANSACTIONAL_EMAIL_NOTIFIER)
    private readonly email: TransactionalEmailNotifier,
    @Inject(NOTICE_RECIPIENTS)
    private readonly users: Pick<
      AuthAccess,
      'noticeEmail' | 'invitedRecipient'
    >,
    @Inject(CATALOG_READS)
    private readonly catalog: Pick<CatalogReads, 'content'>,
  ) {}

  async invitation(
    tx: AppTransaction,
    id: string,
    mail: SendEmailNotificationInput,
    team: string,
    href: string,
  ) {
    const recipient = await this.users.invitedRecipient(tx, mail.to);
    if (
      !recipient ||
      (await this.repo.insert(tx, {
        recipient,
        outcome: 'invitation:' + id,
        subject: 'Csapatmeghívó',
        detail: team + ' · A csatlakozáshoz fogadd el a meghívót.',
        href,
      }))
    )
      await this.email.stage(tx, mail);
  }

  async status(id: string) {
    return { hasUnread: await this.repo.hasUnread(id) };
  }

  markRead(id: string, ids: string[]) {
    return this.repo.markRead(id, ids);
  }

  inbox(id: string, query: CursorPaginationRequestDto) {
    return this.repo.inbox(id, query);
  }

  async send(tx: AppTransaction, notice: Parameters<CourseNotices['send']>[1]) {
    // Winning the inbox insert also reserves exactly one outbox event in the same transaction.
    if (!(await this.repo.insert(tx, notice))) return;
    const to = await this.users.noticeEmail(tx, notice.recipient);
    if (to)
      await this.email.stage(tx, {
        to,
        subject: 'Welle · ' + notice.subject,
        text: notice.detail + '\n' + courseOrigin(this.config) + notice.href,
      });
  }

  async activate(tx: AppTransaction, recipient: string, course: string) {
    const {
      course: { title },
    } = await this.catalog.content(course, tx);
    await this.send(tx, {
      recipient,
      outcome: 'activation:' + course,
      subject: 'A kurzusod elérhető',
      detail: title + ' · Már elkezdheted a tanulást.',
      href: '/learn/' + course,
    });
  }
}
