import { developmentExamples } from "@/starter/development-examples";
import { redirect } from "next/navigation";
import { invitationPath } from "@/features/organization/shared/invitation";
import { WorkspaceDashboard } from "@/features/dashboard/client/workspace-dashboard";

export default async function AppPage({
  searchParams,
}: {
  searchParams: Promise<{ invitation?: string | string[] }>;
}) {
  const { invitation } = await searchParams;
  const path =
    typeof invitation === "string" ? invitationPath(invitation) : undefined;
  if (path) redirect(path);
  if (!developmentExamples) redirect("/app/team");
  return <WorkspaceDashboard />;
}
