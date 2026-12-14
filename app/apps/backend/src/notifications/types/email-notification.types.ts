export type SendEmailNotificationInput = {
  correlation_id?: string;
  subject: string;
  text: string;
  to: string;
};

export type EmailLoggedEvent = { correlation_id: string };
