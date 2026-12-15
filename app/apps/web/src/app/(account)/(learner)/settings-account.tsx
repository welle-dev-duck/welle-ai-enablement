"use client";
import { AccountMenu } from "@/features/courses/client/components/course-header";
import { useNavigationBoundary } from "@/providers/navigation-boundary";

export function SettingsAccount({ email }: { email: string }) {
  const { request } = useNavigationBoundary();
  return <AccountMenu email={email} requestSignOut={request} />;
}
