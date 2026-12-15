import { authOrigin } from "@/lib/course-hosts";
import { headers } from "next/headers";
import { getT } from "@/i18n/server";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

  if (!next) {
    return (
      <Card>
        <CardHeader className="text-center">
          <CardTitle>{t("app.common.interface.invitationNotFound")}</CardTitle>
          <CardDescription>
            {t("app.common.interface.invitationLinkNotValid")}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const session = await getSession();

  if (!session?.user) {
    return (
      <Card>
        <CardHeader className="text-center">
          <CardTitle>{t("app.common.interface.haveBeenInvited")}</CardTitle>
          <CardDescription>
            {t("app.common.interface.signOrCreateAccount")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Button
            nativeButton={false}
            render={<Link href={`/auth/sign-in?invitation=${id}`} />}
          >
            {t("app.common.interface.sign")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <InvitationResponse
      courses={(await headers()).get("host") === new URL(authOrigin).host}
      invitationId={id}
    />
  );
}
