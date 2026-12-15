import type request from 'supertest';
import { NotificationJobKind } from '../../src/notifications/types/notification-job.types.js';
import type { SendEmailNotificationInput } from '../../src/notifications/types/email-notification.types.js';

export async function emailCode(
  application: {
    emails: SendEmailNotificationInput[];
    flushJobs(kind?: string): Promise<void>;
  },
  email: string,
) {
  await application.flushJobs(NotificationJobKind.EMAIL);
  let code: string | undefined;
  await vi.waitFor(
    () => {
      code = application.emails
        .filter(
          (message) =>
            message.to === email && !message.subject.startsWith('Welle · '),
        )
        .at(-1)
        ?.text.match(/\b\d{6}\b/)?.[0];
      expect(code).toBeDefined();
    },
    { timeout: 10000 },
  );
  return code!;
}

export async function signInWithOtp(
  agent: ReturnType<typeof request.agent>,
  email: string,
  application: {
    emails: SendEmailNotificationInput[];
    flushJobs(): Promise<void>;
  },
) {
  await agent
    .post('/api/auth/email-otp/send-verification-otp')
    .send({ email, type: 'sign-in' })
    .expect(200);
  return agent
    .post('/api/auth/sign-in/email-otp')
    .send({ email, otp: await emailCode(application, email) })
    .expect(200);
}
