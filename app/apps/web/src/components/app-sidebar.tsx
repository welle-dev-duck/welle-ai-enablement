"use client";
import { developmentExamples } from "@/starter/development-examples";
import { workspaceRoutes } from "@/starter/workspace-routes";
import { useState } from "react";
import type { ComponentProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/i18n/use-t";
import { Brand } from "@/components/brand";
import { OrgSwitcher } from "@/components/org-switcher";
import { NavUser } from "@/components/nav-user";
import { CalculationCreationSheet } from "@/features/quotes/client/components/calculation-creation-sheet";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  workspaceNavigationPath,
  workspaceNavigation,
  organizationNavigation,
} from "./app-navigation.types";

export function AppSidebar({
  user,
  ...props
}: ComponentProps<typeof Sidebar> & { user: { name: string; email: string } }) {
  const t = useT();
  const pathname = workspaceNavigationPath(usePathname());
  const { setOpenMobile } = useSidebar();
  const [creating, setCreating] = useState(false);
  const groups = [
    { title: "quotes.workspace", items: workspaceNavigation },
    { title: "app.common.interface.settings", items: organizationNavigation },
  ];
  return (
    <>
      <Sidebar variant="sidebar" className="border-r-0" {...props}>
        <SidebarHeader className="gap-6 px-3.5 pb-3 pt-6">
          <Link
            href={workspaceRoutes.afterOrganizationChange}
            className="px-3.5"
            aria-label={t("app.pages.page.tsx.productName")}
          >
            <Brand />
          </Link>
          <OrgSwitcher />
        </SidebarHeader>
        <SidebarContent className="gap-4 px-1.5">
          <nav aria-label={t("quotes.workspace")}>
            {groups.map((group) => (
              <SidebarGroup key={group.title}>
                {group.title !== "quotes.workspace" && (
                  <SidebarGroupLabel className="px-3 text-xs font-normal">
                    {t.dynamic(group.title)}
                  </SidebarGroupLabel>
                )}
                <SidebarMenu>
                  {group.items.map((item) => {
                    const active = item.paths.some((path) => path === pathname);
                    const createsCalculation =
                      item.href === workspaceRoutes.primaryAction;
                    return (
                      <SidebarMenuItem
                        key={item.href}
                        className={
                          item.href === workspaceRoutes.primaryAction
                            ? "mb-4"
                            : undefined
                        }
                      >
                        <SidebarMenuButton
                          variant={
                            item.href === workspaceRoutes.primaryAction
                              ? "primary"
                              : "default"
                          }
                          className={
                            item.href === workspaceRoutes.primaryAction
                              ? "workspace-primary-nav h-11 px-3 text-[13px]"
                              : "h-10 px-3 text-[13px]"
                          }
                          isActive={active}
                          tooltip={t.dynamic(item.title)}
                          aria-haspopup={
                            createsCalculation ? "dialog" : undefined
                          }
                          onClick={
                            createsCalculation
                              ? () => {
                                  setOpenMobile(false);
                                  setCreating(true);
                                }
                              : undefined
                          }
                          render={
                            createsCalculation ? undefined : (
                              <Link
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                                onClick={() => setOpenMobile(false)}
                              />
                            )
                          }
                        >
                          <item.icon />
                          <span>{t.dynamic(item.title)}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroup>
            ))}
          </nav>
        </SidebarContent>
        <SidebarFooter className="px-3 pb-4">
          <NavUser user={user} />
        </SidebarFooter>
      </Sidebar>
      {developmentExamples && (
        <CalculationCreationSheet
          open={creating}
          onClose={() => setCreating(false)}
          onCreated={() => setCreating(false)}
        />
      )}
    </>
  );
}
