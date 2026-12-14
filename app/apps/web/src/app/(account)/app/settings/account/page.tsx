import { AccountForm } from "@/features/settings/client/components/account-form";
import { getSession } from "@/features/auth/server/get-session";

export default async function AccountSettingsPage() {
  const session = await getSession();

  return <AccountForm email={session?.user?.email ?? ""} />;
}
