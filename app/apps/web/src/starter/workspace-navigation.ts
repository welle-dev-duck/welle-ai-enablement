import { developmentExamples } from "@/starter/development-examples";
import {
  FileTextIcon,
  HouseIcon,
  PlusIcon,
  FolderIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import type { MemberActivityLink } from "./workspace-navigation.types";

export const memberActivityLink: MemberActivityLink = ({
  quoteId,
  projectId,
}) => {
  if (!developmentExamples) return;
  if (quoteId)
    return { href: `/app/quotes/${quoteId}/edit`, label: "untitledOffer" };
  if (projectId)
    return { href: `/app/project-detail?id=${projectId}`, label: "project" };
};

export function workspaceNavigationPath(pathname: string) {
  return pathname.replace(
    /^\/app\/quotes\/[^/]+\/(edit|prepare)$/,
    "/app/quotes/$1",
  );
}

export const workspaceNavigation = developmentExamples
  ? ([
      {
        title: "quotes.captureTitle",
        href: "/app/quotes/new",
        icon: PlusIcon,
        paths: ["/app/quotes/new"],
      },
      {
        title: "dashboard.title",
        href: "/app",
        icon: HouseIcon,
        paths: ["/app"],
      },
      {
        title: "quotes.offers.title",
        href: "/app/quotes",
        icon: FileTextIcon,
        paths: ["/app/quotes", "/app/quotes/edit", "/app/quotes/prepare"],
      },
      {
        title: "quotes.projects.title",
        href: "/app/projects",
        icon: FolderIcon,
        paths: ["/app/projects", "/app/project-detail"],
      },
      {
        title: "quotes.customers.title",
        href: "/app/customers",
        icon: UsersIcon,
        paths: ["/app/customers", "/app/customer-detail"],
      },
    ] as const)
  : [];
export const examplePageTitles: Record<string, string> = {
  "/app": "dashboard.title",
  "/app/quotes/edit": "quotes.quoteTitle",
  "/app/quotes/prepare": "quotes.prepareOffer",
  "/app/customer-detail": "quotes.customers.title",
  "/app/project-detail": "quotes.projects.title",
};
