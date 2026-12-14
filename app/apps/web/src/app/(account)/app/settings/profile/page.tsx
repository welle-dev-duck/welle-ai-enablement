import { ProfileForm } from "@/features/settings/client/components/profile-form";
import { getSession } from "@/features/auth/server/get-session";

export default async function ProfileSettingsPage() {
  const session = await getSession();
  const name = session?.user?.name ?? "";
  const parts = name.trim().split(/\s+/).filter(Boolean);

  return (
    <ProfileForm
      firstName={parts[0] ?? ""}
      lastName={parts.slice(1).join(" ")}
    />
  );
}
