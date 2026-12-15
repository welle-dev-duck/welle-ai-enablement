import { authOrigin } from "@/lib/course-hosts";
import { headers } from "next/headers";
import { getT } from "@/i18n/server";
import Link from "next/link";

import { ArrowRight } from "lucide-react";
import { InvitationResponse } from "@/features/organization/client/components/invitation-response";
import { invitationPath } from "@/features/organization/shared/invitation";
import { getSession } from "@/features/auth/server/get-session";

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const t = await getT();
  const { id } = await params;
  const next = invitationPath(id);

  if (!next)
    return (
      <>
        <h1>{t("authFlow.invalidInvite")}</h1>
        <p className="entry-intro">{t("authFlow.invalidInviteHint")}</p>
        <Link className="entry-primary" href="/auth/sign-in">
          {t("authFlow.backToLogin")}
          <ArrowRight />
        </Link>
      </>
    );
  const session = await getSession();
  if (!session?.user)
    return (
      <>
        <h1>{t("authFlow.invitationTitle")}</h1>
        <p className="entry-intro">{t("authFlow.inviteIntro")}</p>
        <Link className="entry-primary" href={"/auth/sign-in?invitation=" + id}>
          {t("authFlow.inviteAction")}
          <ArrowRight />
        </Link>
      </>
    );
  return (
    <InvitationResponse
      key={id}
      courses={(await headers()).get("host") === new URL(authOrigin).host}
      invitationId={id}
    />
  );
}
