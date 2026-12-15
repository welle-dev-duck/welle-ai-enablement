import { EntryShell } from "@/features/auth/client/components/entry-shell";
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <EntryShell>{children}</EntryShell>;
}
