export const ReportStatus = {
  NEW: 'new',
  STARTED: 'started',
  COMPLETED: 'completed',
} as const;
export type ReportStatus = (typeof ReportStatus)[keyof typeof ReportStatus];
