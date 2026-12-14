"use client";
import { useNavigationBoundary } from "@/providers/navigation-boundary";
import { toast } from "sonner";
import { useT } from "@/i18n/use-t";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { authClient } from "@/features/auth/client/auth-client";
import {
  BellIcon,
  CaretUpDownIcon,
  GearIcon,
  SignOutIcon,
  UserIcon,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";

export function NavUser({
  user,
}: {
  user: {
    name: string;
    email: string;
  };
}) {
  const t = useT();
  const { isMobile } = useSidebar();
  const router = useRouter();
  const navigation = useNavigationBoundary();
  const { data: session } = authClient.useSession();
  const name =
    session?.user.name?.trim() ||
    user.name.trim() ||
    t("app.features.organization.members.workspaceUser");
  const initials =
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "R";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton size="lg" className="aria-expanded:bg-muted" />
            }
          >
            <Avatar>
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{name}</span>
              <span className="truncate text-xs">{user.email}</span>
            </div>
            <CaretUpDownIcon className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar>
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{name}</span>
                    <span className="truncate text-xs">{user.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => router.push("/app/settings/profile")}
              >
                <UserIcon />
                {t("app.common.interface.profile")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/app/settings/account")}
              >
                <GearIcon />
                {t("app.common.interface.account")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/app/settings/preferences")}
              >
                <BellIcon />
                {t("app.common.interface.preferences")}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            {session?.user.role?.split(",").includes("admin") && (
              <DropdownMenuItem onClick={() => router.push("/app/feedback")}>
                {t("app.common.interface.pilotFeedback")}
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                navigation.request(async () => {
                  try {
                    const result = await authClient.signOut();
                    if (result.error) {
                      toast.error(t("errors.api.internal"));
                      return;
                    }
                    router.replace("/auth/sign-in");
                  } catch {
                    toast.error(t("errors.api.internal"));
                  }
                });
              }}
            >
              <SignOutIcon />
              {t("app.common.interface.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
