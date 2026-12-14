import type { SendEmailNotificationInput } from '../types/email-notification.types.js';

export interface EmailNotifier {
  send(input: SendEmailNotificationInput): Promise<void>;
}
