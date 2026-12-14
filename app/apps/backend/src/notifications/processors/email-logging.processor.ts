import { Inject, Injectable, type OnModuleInit } from '@nestjs/common';
import type { JobRegistration } from '../../queue/interfaces/job-registration.interface.js';
import { JOB_REGISTRATION } from '../../queue/queue.tokens.js';
import type { EmailLogSink } from '../interfaces/email-log-sink.interface.js';
import { EMAIL_LOG_SINK } from '../notifications.tokens.js';
import { NotificationJobKind } from '../types/notification-job.types.js';
@Injectable()
export class EmailLoggingProcessor implements OnModuleInit {
  constructor(
    @Inject(JOB_REGISTRATION) private readonly handlers: JobRegistration,
    @Inject(EMAIL_LOG_SINK) private readonly sink: EmailLogSink,
  ) {}

  onModuleInit() {
    this.handlers.register(
      NotificationJobKind.EMAIL,
      async (payload, eventId) => {
        if (
          typeof payload.to !== 'string' ||
          typeof payload.subject !== 'string' ||
          typeof payload.text !== 'string'
        )
          throw new Error('Invalid email notification.');
        await this.sink.write(
          { to: payload.to, subject: payload.subject, text: payload.text },
          eventId,
        );
      },
    );
  }
}
