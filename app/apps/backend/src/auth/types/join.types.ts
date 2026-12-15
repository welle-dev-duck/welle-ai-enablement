export const JoinStatus = {
  PENDING: 'pending',
  APPROVED: 'approved',
  DECLINED: 'declined',
} as const;

export type JoinStatus = (typeof JoinStatus)[keyof typeof JoinStatus];
