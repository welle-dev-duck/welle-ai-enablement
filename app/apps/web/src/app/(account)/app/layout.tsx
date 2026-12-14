import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { getSession } from "@/features/auth/server/get-session";
import { ThemeScope } from "@/features/theme/client/theme";
import { NavigationBoundary } from "@/providers/navigation-boundary";
import { QueryProvider } from "@/providers/query-provider";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  return (
    <QueryProvider userId={session.user.id}>
      <ThemeScope>
        <NavigationBoundary>
          <AppShell
            user={{
              name: session.user.name ?? "",
              email: session.user.email,
            }}
          >
            {children}
          </AppShell>
        </NavigationBoundary>
      </ThemeScope>
    </QueryProvider>
  );
}
