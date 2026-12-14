import type { AppTransaction } from '../../database/types/database.types.js';
import type { SendEmailNotificationInput } from '../types/email-notification.types.js';

export interface TransactionalEmailNotifier {
  stage(tx: AppTransaction, input: SendEmailNotificationInput): Promise<string>;
}
