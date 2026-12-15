import type { AppTransaction } from '../../../database/types/database.types.js';
export interface CourseNotices {
  invitation(
    tx: AppTransaction,
    id: string,
    mail: { to: string; subject: string; text: string },
    team: string,
    href: string,
  ): Promise<void>;
  send(
    tx: AppTransaction,
    notice: {
      recipient: string;
      outcome: string;
      subject: string;
      detail: string;
      href: string;
    },
  ): Promise<void>;
  activate(
    tx: AppTransaction,
    recipient: string,
    course: string,
  ): Promise<void>;
}
