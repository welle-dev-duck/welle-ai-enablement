export const ProjectAuditAction = {
  PROJECT_CREATED: 'project.created',
  PROJECT_UPDATED: 'project.updated',
  PROJECT_ARCHIVED: 'project.archived',
  PROJECT_RESTORED: 'project.restored',
  PROJECT_DELETED: 'project.deleted',
  QUOTE_CREATED: 'quote.created',
  QUOTE_UPDATED: 'quote.updated',
  QUOTE_PREPARED: 'quote.prepared',
  QUOTE_MOVED: 'quote.moved',
  QUOTE_DELETED: 'quote.deleted',
  OFFER_PUBLISHED: 'offer.published',
  OFFER_REVOKED: 'offer.revoked',
  OFFER_DECIDED: 'offer.decided',
  WORKFLOW_STARTED: 'workflow.started',
  WORKFLOW_COMPLETED: 'workflow.completed',
  WORKFLOW_FAILED: 'workflow.failed',
} as const;
export type ProjectAuditAction =
  (typeof ProjectAuditAction)[keyof typeof ProjectAuditAction];
export const AuditActorKind = {
  MEMBER: 'member',
  CUSTOMER: 'customer',
  SYSTEM: 'system',
} as const;
export type AuditActorKind =
  (typeof AuditActorKind)[keyof typeof AuditActorKind];
export type ProjectAuditActor = {
  organizationId: string;
  userId: string | null;
  actorKind?: AuditActorKind;
};
