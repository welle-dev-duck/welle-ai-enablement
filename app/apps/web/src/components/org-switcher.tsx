"use client";
import { workspaceRoutes } from "@/starter/workspace-routes";
import { useT } from "@/i18n/use-t";

import { useNavigationBoundary } from "@/providers/navigation-boundary";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";
import {
  PlusIcon,
  BuildingsIcon,
  CaretUpDownIcon,
  CheckIcon,
} from "@phosphor-icons/react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { authClient } from "@/features/auth/client/auth-client";
import { CreateOrganizationForm } from "@/features/organization/client/components/no-organization";

export function OrgSwitcher() {
  const t = useT();
  const router = useRouter();
  const navigation = useNavigationBoundary();
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const { data: organizations } = authClient.useListOrganizations();
  const { data: activeOrganization } = authClient.useActiveOrganization();
  const orgs = organizations ?? [];

  async function selectOrganization(organizationId: string) {
    if (pending) return;
    setPending(true);
    try {
      const result = await authClient.organization.setActive({
        organizationId,
      });
      if (result.error)
        throw new Error(
          result.error.message ??
            "app.common.interface.couldNotSwitchOrganization",
        );
      setOpen(false);
      router.replace(workspaceRoutes.afterOrganizationChange);
      router.refresh();
    } catch (error) {
      toast.error(
        t.dynamic(
          error instanceof Error
            ? error.message
            : "app.common.interface.couldNotSwitchOrganization",
        ),
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="border border-sidebar-border bg-card/60 aria-expanded:bg-sidebar-accent"
              />
            }
          >
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-accent font-heading text-[11px] font-semibold text-sidebar-accent-foreground">
              {activeOrganization?.name
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0])
                .join("") || <BuildingsIcon className="size-4" />}
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate text-xs font-semibold">
                {activeOrganization?.name ??
                  t("app.common.interface.noOrganization")}
              </span>
              <span className="truncate text-[10px] text-muted-foreground">
                {activeOrganization?.slug ??
                  t("app.common.interface.selectOrganization")}
              </span>
            </div>
            <CaretUpDownIcon className="ml-auto size-4" />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-64 gap-1 p-1">
            {orgs.length === 0 ? (
              <p className="px-2 py-1.5 text-sm text-muted-foreground">
                {t("app.common.interface.notMemberOrganizationYet")}
              </p>
            ) : (
              orgs.map((organization) => {
                const selected = organization.id === activeOrganization?.id;

                return (
                  <button
                    key={organization.id}
                    type="button"
                    disabled={pending}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
                    onClick={() => {
                      setOpen(false);
                      if (!selected)
                        navigation.request(() =>
                          selectOrganization(organization.id),
                        );
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {organization.name}
                    </span>
                    {selected ? (
                      <CheckIcon className="size-4 shrink-0" />
                    ) : null}
                  </button>
                );
              })
            )}
            <Separator />
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
              onClick={() => {
                setOpen(false);
                navigation.request(() => setCreateOpen(true));
              }}
            >
              <PlusIcon className="size-4" />
              {t("app.common.interface.createOrganization")}
            </button>
          </PopoverContent>
        </Popover>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {t("app.common.interface.createOrganization")}
              </DialogTitle>
            </DialogHeader>
            <CreateOrganizationForm onCreated={() => setCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
