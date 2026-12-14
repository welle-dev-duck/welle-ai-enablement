export const DecisionOutcome = {
  ACCEPT: 'accept',
  DECLINE: 'decline',
} as const;
export const PublicationCredentials = {
  CONTEXT: 'welle-offer:v1',
} as const;
export type DecisionOutcome =
  (typeof DecisionOutcome)[keyof typeof DecisionOutcome];
export const PublicationState = {
  AVAILABLE: 'available',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
  EXPIRED: 'expired',
  REVOKED: 'revoked',
  SUPERSEDED: 'superseded',
} as const;
export type PublicationState =
  (typeof PublicationState)[keyof typeof PublicationState];
export type PublicationRecord =
  typeof import('../models/quote.schema.js').publication.$inferSelect;
export type PublicationInsert =
  typeof import('../models/quote.schema.js').publication.$inferInsert;
export type PublicationDecision = Pick<
  PublicationRecord,
  'decision' | 'signerName' | 'decisionReason' | 'decidedAt' | 'decisionId'
>;
