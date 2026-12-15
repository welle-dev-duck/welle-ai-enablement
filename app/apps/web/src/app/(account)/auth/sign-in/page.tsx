import { coursePath, authOrigin } from "@/lib/course-hosts";
import { headers } from "next/headers";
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
    course?: string;
    callback?: string;
    invitation?: string;
    reauth?: string;
    error?: string;
  }>;
}) {
  const { course, callback, invitation, reauth, error } = await searchParams;
  const courseLogin =
    (await headers()).get("host") === new URL(authOrigin).host &&
    !invitation &&
    !callback;
  const next = courseLogin
    ? "/auth/course-return?to=" +
      encodeURIComponent(coursePath(course ?? "/library"))
    : (invitationPath(invitation) ?? invitationCallback(callback) ?? "/app");
  const session = await getSession();

  if (session?.user && reauth !== "1") {
    redirect(next);
  }

  return (
    <SignInForm
      redirectTo={next}
      reauthenticate={reauth === "1"}
      providerInterrupted={Boolean(error)}
      invitationId={invitationPath(invitation) ? invitation : undefined}
    />
  );
}
