export interface OrganizationMemberships {
  membership(
    organizationId: string,
    userId: string,
    sessionId: string,
  ): Promise<{ id: string; role: string } | undefined>;
  latestMembership(
    userId: string,
  ): Promise<{ organizationId: string } | undefined>;
}
