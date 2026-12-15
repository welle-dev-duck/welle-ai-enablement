"use client";
import { useT } from "@/i18n/use-t";
import { usePathname, useSearchParams } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/features/auth/client/auth-client";
import { EntryShell } from "@/features/auth/client/components/entry-shell";
import { NoOrganization } from "@/features/organization/client/components/no-organization";
import { InvitationResponse } from "@/features/organization/client/components/invitation-response";
import { invitationPath } from "@/features/organization/shared/invitation";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  workspaceNavigationPath,
  workspaceNavigation,
  organizationNavigation,
  workspacePageTitles,
} from "./app-navigation.types";

export function AppShell({
  user,
  children,
}: {
  user: { name: string; email: string };
  children: React.ReactNode;
}) {
  const t = useT();
  const pathname = workspaceNavigationPath(usePathname());
  const searchParams = useSearchParams();
  const invitationId = invitationPath(searchParams.get("invitation"))
    ?.split("/")
    .pop();
  const { data: organizations, isPending } = authClient.useListOrganizations();
  if (isPending)
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner />
      </div>
    );
  if (!organizations?.length) {
    if (invitationId)
      return (
        <EntryShell>
          <InvitationResponse key={invitationId} invitationId={invitationId} />
        </EntryShell>
      );
    return <NoOrganization />;
  }
  const title =
    workspacePageTitles[pathname] ??
    [...workspaceNavigation, ...organizationNavigation].find(
      (item) => item.href === pathname,
    )?.title ??
    "quotes.workspace";
  return (
    <SidebarProvider
      className="workshop-app h-svh min-h-0 overflow-hidden"
      style={{ "--sidebar-width": "14rem" } as React.CSSProperties}
    >
      <AppSidebar user={user} />
      <SidebarInset className="h-svh min-h-0 min-w-0 bg-transparent">
        <header className="flex h-14 shrink-0 items-center gap-3 px-8 text-xs text-muted-foreground">
          <SidebarTrigger className="-ml-1 min-[1101px]:hidden" />
          <span className="truncate font-medium text-foreground">
            {t.dynamic(title)}
          </span>
        </header>
        <div className="workspace-canvas min-h-0 flex-1 overflow-auto rounded-t-xl border bg-card md:mb-2 md:mr-2 md:rounded-xl">
          <div className="workspace-content w-full min-w-0 px-8">
            {children}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
