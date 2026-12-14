export interface OrganizationMemberships {
  membership(
    organizationId: string,
    userId: string,
  ): Promise<{ id: string; role: string } | undefined>;
  latestMembership(
    userId: string,
  ): Promise<{ organizationId: string } | undefined>;
}
