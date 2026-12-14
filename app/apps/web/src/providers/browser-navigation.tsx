"use client";
import { NavigationGuardProvider } from "nextjs-nav-guard";
import type { ReactNode } from "react";

// Keep the history listener mounted before authenticated/async route content.
export function BrowserNavigation({ children }: { children: ReactNode }) {
  return <NavigationGuardProvider>{children}</NavigationGuardProvider>;
}
