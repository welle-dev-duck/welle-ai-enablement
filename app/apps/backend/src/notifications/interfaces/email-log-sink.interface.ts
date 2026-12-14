import type { SendEmailNotificationInput } from '../types/email-notification.types.js';

export interface EmailLogSink {
  write(input: SendEmailNotificationInput, eventId: string): Promise<void>;
}
