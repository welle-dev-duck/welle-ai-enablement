import { Module } from '@nestjs/common';

import { QueueModule } from '../queue/queue.module.js';
import { EmailLogService } from './email-log.service.js';
import { EmailNotificationService } from './email-notification.service.js';
import {
  EMAIL_LOG_SINK,
  EMAIL_NOTIFIER,
  TRANSACTIONAL_EMAIL_NOTIFIER,
} from './notifications.tokens.js';
import { EmailLoggingProcessor } from './processors/email-logging.processor.js';

@Module({
  imports: [QueueModule],

  providers: [
    EmailNotificationService,
    EmailLoggingProcessor,
    EmailLogService,
    { provide: EMAIL_LOG_SINK, useExisting: EmailLogService },
    {
      provide: EMAIL_NOTIFIER,
      useExisting: EmailNotificationService,
    },
    {
      provide: TRANSACTIONAL_EMAIL_NOTIFIER,
      useExisting: EmailNotificationService,
    },
  ],
  exports: [EMAIL_NOTIFIER, TRANSACTIONAL_EMAIL_NOTIFIER],
})
export class NotificationsModule {}
