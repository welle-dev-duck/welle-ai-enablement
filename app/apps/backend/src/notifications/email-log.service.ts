import { Injectable, Logger } from '@nestjs/common';
import type { EmailLogSink } from './interfaces/email-log-sink.interface.js';
import type { SendEmailNotificationInput } from './types/email-notification.types.js';

@Injectable()
export class EmailLogService implements EmailLogSink {
  private readonly logger = new Logger(EmailLogService.name);

  async write(input: SendEmailNotificationInput, eventId: string) {
    this.logger.log({ eventId, mode: 'log-only', ...input });
  }
}
