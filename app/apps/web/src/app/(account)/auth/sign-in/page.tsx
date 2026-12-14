import { redirect } from "next/navigation";

import { SignInForm } from "@/features/auth/client/components/sign-in-form";
import { getSession } from "@/features/auth/server/get-session";
import { invitationPath } from "@/features/organization/shared/invitation";

function invitationCallback(value: string | undefined) {
  if (value === "/app/settings/account") return value;
  if (!value?.startsWith("/auth/invitation/") || value.includes("://")) {
    return null;
  }

  return value;
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{
    callback?: string;
    invitation?: string;
    reauth?: string;
  }>;
}) {
  const { callback, invitation, reauth } = await searchParams;
  const next =
    invitationPath(invitation) ?? invitationCallback(callback) ?? "/app";
  const session = await getSession();

  if (session?.user && reauth !== "1") {
    redirect(next);
  }

  return (
    <SignInForm
      redirectTo={next}
      invitationId={invitationPath(invitation) ? invitation : undefined}
    />
  );
}
