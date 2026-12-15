"use client";
import { authClient } from "@/features/auth/client/auth-client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiJson, apiRequest } from "@/lib/api-client";
import {
  JoinCodeDtoSchema,
  JoinInputDtoSchema,
  JoinDecisionDtoSchema,
} from "@/generated/api.schemas";
import { useT } from "@/i18n/use-t";
const root = "/api/courses/joins";
export function JoinAction({
  request,
  manager,
}: {
  request?: string;
  manager?: boolean;
}) {
  const t = useT(),
    router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function submit(approve?: boolean) {
    setBusy(true);
    setFailed(false);
    try {
      if (request) {
        await apiRequest(root + "/" + request, {
          method: "POST",
          body: JSON.stringify(JoinDecisionDtoSchema.parse({ approve })),
        });
      } else if (manager) {
        setCode(
          (await apiJson(root + "/code", JoinCodeDtoSchema, { method: "POST" }))
            .code,
        );
        return;
      } else {
        await apiRequest(root, {
          method: "POST",
          body: JSON.stringify(JoinInputDtoSchema.parse({ code: code.trim() })),
        });
        setCode("");
      }
      router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="teams">
      {request ? (
        <div className="row">
          <button
            className="cta ink"
            disabled={busy}
            onClick={() => void submit(true)}
          >
            {t("courses.joinApprove")}
          </button>
          <button
            className="textButton"
            disabled={busy}
            onClick={() => void submit(false)}
          >
            {t("courses.joinReject")}
          </button>
        </div>
      ) : manager ? (
        code ? (
          <label>
            {t("courses.teamCode")}
            <input readOnly value={code} onFocus={(e) => e.target.select()} />
          </label>
        ) : (
          <button
            className="textButton"
            disabled={busy}
            onClick={() => void submit()}
          >
            {t("courses.getCode")}
          </button>
        )
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label>
            {t("courses.joinCode")}
            <input
              value={code}
              required
              maxLength={40}
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
          <button className="cta ink" disabled={busy}>
            {t("courses.joinSend")}
          </button>
        </form>
      )}
      {failed && <p role="alert">{t("courses.joinError")}</p>}
    </div>
  );
}

export function SwitchForRequest({ teamId }: { teamId: string }) {
  const t = useT(),
    { data, isPending } = authClient.useListOrganizations();
  const [failed, setFailed] = useState(false);
  if (isPending) return <p>{t("courses.loadingTeams")}</p>;
  const team = data?.find((item) => item.id === teamId);
  if (!team || failed)
    return <p role="alert">{t("courses.unavailableRequest")}</p>;
  return (
    <button
      className="cta ink"
      onClick={async () => {
        const result = await authClient.organization.setActive({
          organizationId: teamId,
        });
        if (result.error) return setFailed(true);
        window.location.reload();
      }}
    >
      {t("courses.switchRequest", { name: team.name })}
    </button>
  );
}
