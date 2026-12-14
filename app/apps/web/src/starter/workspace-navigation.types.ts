export type WorkspaceRoutes = {
  entry: string;
  afterOrganizationChange: string;
  primaryAction: string | null;
};

export type MemberActivityLink = (event: {
  quoteId: string | null;
  projectId: string | null;
}) => { href: string; label: "untitledOffer" | "project" } | undefined;
