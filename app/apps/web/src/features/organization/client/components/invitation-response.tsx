"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import { useT } from "@/i18n/use-t";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/features/auth/client/auth-client";
import { OnboardingNameSchema } from "@/features/auth/shared/auth.schemas";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Required } from "@/components/ui/required";

const roleLabels: Record<string, string> = {
  owner: "Tulajdonos",
  admin: "Adminisztrátor",
  member: "Tag",
};

function roleLabel(role: string | null | undefined) {
  if (!role) {
    return "app.features.organization.invitation-response.user";
  }

  return role
    .split(",")
    .map((part) => roleLabels[part.trim()] ?? part.trim())
    .join(", ");
}

export function InvitationResponse({
  invitationId,
  courses,
}: {
  invitationId: string;
  courses?: boolean;
}) {
  const t = useT();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [personalName, setPersonalName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"accept" | "decline" | null>(null);
  const [invitation, setInvitation] = useState<{
    organizationName: string;
    role: string | null;
    inviterEmail: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data, error: loadError } =
        await authClient.organization.getInvitation({
          query: { id: invitationId },
        });

      if (cancelled) {
        return;
      }

      if (loadError || !data) {
        setError(
          loadError?.message ?? "This invitation is invalid or has expired.",
        );
        return;
      }

      setInvitation({
        organizationName: data.organizationName,
        role: data.role,
        inviterEmail: data.inviterEmail,
      });
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [invitationId]);

  async function accept() {
    setPending("accept");
    setError(null);
    if (!session?.user.name.trim()) {
      const person = OnboardingNameSchema.safeParse({ name: personalName });
      if (!person.success) {
        setError("authFlow.nameRequired");
        setPending(null);
        return;
      }
      const updated = await authClient.updateUser({ name: person.data.name });
      if (updated.error) {
        setError("authFlow.saveError");
        setPending(null);
        return;
      }
    }
    const { data, error: acceptError } =
      await authClient.organization.acceptInvitation({
        invitationId,
      });

    if (acceptError || !data) {
      setError(
        acceptError?.message ??
          "app.features.organization.invitation-response.couldNotAcceptInvitation",
      );
      setPending(null);
      return;
    }

    const active = await authClient.organization.setActive({
      organizationId: data.invitation.organizationId,
    });
    if (active.error) {
      setError("courses.invalidInvitation");
      setPending(null);
      return;
    }
    if (courses) {
      router.replace("/auth/course-return?to=%2Fteam");
      return;
    }
    router.push("/app/onboarding");
    router.refresh();
  }

  async function decline() {
    setPending("decline");
    setError(null);
    const { error: rejectError } =
      await authClient.organization.rejectInvitation({
        invitationId,
      });

    if (rejectError) {
      setError(
        rejectError.message ??
          "app.features.organization.invitation-response.couldNotDeclineInvitation",
      );
      setPending(null);
      return;
    }

    router.push(courses ? "/auth/course-return?to=%2Flibrary" : "/app");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle>
          {t(
            "app.features.organization.invitation-response.organizationInvitation",
          )}
        </CardTitle>
        <CardDescription>
          {invitation
            ? t("app.features.organization.invitation-response.invitedJoinAs", {
                email: invitation.inviterEmail,
                organization: invitation.organizationName,
                role: t.dynamic(roleLabel(invitation.role)),
              })
            : t(
                "app.features.organization.invitation-response.reviewInvitationBeforeJoin",
              )}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {error && courses ? (
          <>
            <p role="alert">{t("courses.invalidInvitation")}</p>
            <Button
              onClick={async () => {
                await authClient.signOut();
                router.replace(
                  "/auth/sign-in?reauth=1&invitation=" + invitationId,
                );
              }}
            >
              {t("courses.inviteSwitch")}
            </Button>
          </>
        ) : error ? (
          <ErrorToast message={t.dynamic(error ?? "")} />
        ) : null}
        {!invitation && !error ? (
          <div className="flex justify-center py-4">
            <Spinner />
          </div>
        ) : null}
        {invitation ? (
          <div className="flex flex-col gap-2">
            {!session?.user.name.trim() && (
              <Field>
                <FieldLabel htmlFor="invitee-name">
                  <Required text={t("authFlow.yourName")} />
                </FieldLabel>
                <Input
                  id="invitee-name"
                  placeholder={t("quotes.placeholders.name")}
                  autoComplete="name"
                  value={personalName}
                  maxLength={100}
                  required
                  onChange={(event) => setPersonalName(event.target.value)}
                />
              </Field>
            )}
            <Button
              type="button"
              disabled={pending !== null}
              onClick={() => void accept()}
            >
              {pending === "accept" ? (
                <Spinner data-icon="inline-start" />
              ) : null}
              {t("app.features.organization.invitation-response.accept")}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={pending !== null}
              onClick={() => void decline()}
            >
              {pending === "decline" ? (
                <Spinner data-icon="inline-start" />
              ) : null}
              {t("app.features.organization.invitation-response.decline")}
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
