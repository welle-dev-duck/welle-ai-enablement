import { Inject, Injectable } from '@nestjs/common';
import type { AppTransaction } from '../database/types/database.types.js';
import type {
  OutboxPublisher,
  TransactionalOutbox,
} from '../queue/interfaces/outbox-publisher.interface.js';
import {
  OUTBOX_PUBLISHER,
  TRANSACTIONAL_OUTBOX,
} from '../queue/queue.tokens.js';
import { QueueName } from '../queue/types/queue-routing.types.js';
import type { EmailNotifier } from './interfaces/email-notifier.interface.js';
import type { TransactionalEmailNotifier } from './interfaces/transactional-email-notifier.interface.js';
import type { SendEmailNotificationInput } from './types/email-notification.types.js';
import { NotificationJobKind } from './types/notification-job.types.js';
@Injectable()
export class EmailNotificationService
  implements EmailNotifier, TransactionalEmailNotifier
{
  constructor(
    @Inject(OUTBOX_PUBLISHER) private readonly outbox: OutboxPublisher,
    @Inject(TRANSACTIONAL_OUTBOX)
    private readonly transactionalOutbox: TransactionalOutbox,
  ) {}

  async send(input: SendEmailNotificationInput) {
    await this.outbox.publish(NotificationJobKind.EMAIL, { ...input });
  }

  stage(tx: AppTransaction, input: SendEmailNotificationInput) {
    return this.transactionalOutbox.enqueue(
      tx,
      NotificationJobKind.EMAIL,
      { ...input },
      QueueName.FAST,
    );
  }
}
