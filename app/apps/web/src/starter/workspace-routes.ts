import { developmentExamples } from "@/starter/development-examples";
import type { WorkspaceRoutes } from "./workspace-navigation.types";

export const workspaceRoutes: WorkspaceRoutes = {
  entry: "/app",
  afterOrganizationChange: "/app",
  primaryAction: developmentExamples ? "/app/quotes/new" : null,
};
