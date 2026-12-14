import {
  CreditCardIcon,
  UsersIcon,
  BuildingsIcon,
  PaletteIcon,
} from "@phosphor-icons/react";
import { examplePageTitles } from "@/starter/workspace-navigation";
export {
  workspaceNavigation,
  workspaceNavigationPath,
} from "@/starter/workspace-navigation";

export const organizationNavigation = [
  {
    title: "starter.billing",
    href: "/app/organization/billing",
    icon: CreditCardIcon,
    paths: ["/app/organization/billing"],
  },
  {
    title: "quotes.business",
    href: "/app/business",
    icon: BuildingsIcon,
    paths: ["/app/business", "/app/onboarding", "/app/organization/general"],
  },
  {
    title: "quotes.branding",
    href: "/app/branding",
    icon: PaletteIcon,
    paths: ["/app/branding", "/app/organization/branding"],
  },
  {
    title: "quotes.team.title",
    href: "/app/team",
    icon: UsersIcon,
    paths: ["/app/team", "/app/member-detail", "/app/organization/members"],
  },
] as const;
export const workspacePageTitles: Record<string, string> = {
  ...examplePageTitles,
  "/app/member-detail": "quotes.team.title",
  "/app/onboarding": "quotes.business",
  "/app/settings/profile": "app.pages.settings.personalSettings",
  "/app/settings/account": "app.pages.settings.personalSettings",
  "/app/settings/preferences": "app.pages.settings.personalSettings",
  "/app/organization/billing": "Számlázás",
};
