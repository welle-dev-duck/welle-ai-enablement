import { ThemeScope } from "@/features/theme/client/theme";
import { EntryShell } from "@/features/auth/client/components/entry-shell";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeScope>
      <EntryShell>{children}</EntryShell>
    </ThemeScope>
  );
}
