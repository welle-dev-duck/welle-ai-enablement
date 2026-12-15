"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useT } from "@/i18n/use-t";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [unavailable, setUnavailable] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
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
        if (loadError && (loadError.status >= 500 || loadError.status === 429))
          setLoadFailed(true);
        else setUnavailable(true);
        return;
      }

      setInvitation({
        organizationName: data.organizationName,
        role: data.role,
        inviterEmail: data.inviterEmail,
      });
    }

    void load().catch(() => {
      if (!cancelled) setLoadFailed(true);
    });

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
      router.replace("/auth/course-return?to=%2Fteam&joined=1");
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
        "app.features.organization.invitation-response.couldNotDeclineInvitation",
      );
      setPending(null);
      return;
    }

    router.push(courses ? "/auth/course-return?to=%2Flibrary" : "/app");
    router.refresh();
  }

  async function respond(action: "accept" | "decline") {
    try {
      await (action === "accept" ? accept() : decline());
    } catch {
      setError(
        action === "accept"
          ? "app.features.organization.invitation-response.couldNotAcceptInvitation"
          : "app.features.organization.invitation-response.couldNotDeclineInvitation",
      );
      setPending(null);
    }
  }
  if (loadFailed)
    return (
      <>
        <h1>{t("authFlow.invitationTitle")}</h1>
        <p className="entry-warning" role="alert">
          {t("authFlow.inviteLoadError")}
        </p>
        <button
          className="entry-primary"
          onClick={() => window.location.reload()}
        >
          {t("app.common.actions.retry")} <ArrowRight />
        </button>
      </>
    );
  if (unavailable || (!sessionPending && !session?.user))
    return (
      <>
        <h1>{t("authFlow.otherAccount")}</h1>
        {session?.user && (
          <p className="entry-intro">
            {t("authFlow.signedInAs")}
            <br />
            <strong>{session.user.email}</strong>
          </p>
        )}
        <p className="entry-warning" role="alert">
          {t("courses.invalidInvitation")}
        </p>
        <button
          className="entry-primary"
          onClick={async () => {
            await authClient.signOut();
            router.replace(
              "/auth/sign-in?reauth=1&invitation=" +
                encodeURIComponent(invitationId),
            );
          }}
        >
          {t("courses.inviteSwitch")}
          <ArrowRight />
        </button>
        <Link
          className="entry-link"
          href={courses ? "/auth/course-return?to=%2Flibrary" : "/app"}
        >
          {t(courses ? "authFlow.switchBack" : "authFlow.cancel")}
        </Link>
      </>
    );
  if (!invitation || !session?.user)
    return (
      <div role="status">
        <h1>{t("authFlow.inviteChecking")}</h1>
        <p className="entry-intro">{t("authFlow.inviteCheckingHint")}</p>
        <div className="entry-loading" />
      </div>
    );
  const needsName = !session.user.name.trim();
  return (
    <>
      <h1 className={needsName ? "entry-question" : undefined}>
        {t(needsName ? "authFlow.inviteName" : "authFlow.invitationTitle")}
      </h1>
      <p className="entry-intro">
        <strong>{invitation.organizationName}</strong> ·{" "}
        {t.dynamic(roleLabel(invitation.role))}
        <br />
        {t("app.features.organization.invitation-response.invitedJoinAs", {
          email: invitation.inviterEmail,
        })}
      </p>
      {needsName && (
        <Field>
          <FieldLabel htmlFor="invitee-name">
            <Required text={t("authFlow.yourName")} />
          </FieldLabel>
          <Input
            id="invitee-name"
            value={personalName}
            autoComplete="name"
            maxLength={100}
            required
            disabled={!!pending}
            aria-invalid={error === "authFlow.nameRequired"}
            aria-describedby={error ? "invite-error" : undefined}
            onChange={(e) => {
              setPersonalName(e.target.value);
              setError(null);
            }}
          />
        </Field>
      )}
      {courses && <p className="entry-note">{t("authFlow.memberAccess")}</p>}
      {error && (
        <p id="invite-error" role="alert" className="entry-warning">
          {t.dynamic(error)}
        </p>
      )}
      <button
        type="button"
        className="entry-primary"
        disabled={!!pending}
        onClick={() => void respond("accept")}
      >
        {t("app.features.organization.invitation-response.accept")}
        {pending === "accept" ? <Spinner /> : <ArrowRight />}
      </button>
      <button
        type="button"
        className="entry-link"
        disabled={!!pending}
        onClick={() => void respond("decline")}
      >
        {pending === "decline" && <Spinner />}
        {t("app.features.organization.invitation-response.decline")}
      </button>
    </>
  );
}
