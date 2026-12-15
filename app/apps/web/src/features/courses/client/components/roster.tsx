"use client";
import { useConfirmation } from "./confirmation";
import { apiRequest } from "@/lib/api-client";
import { CloseTeamDtoSchema, TransferDtoSchema } from "@/generated/api.schemas";
import { useState } from "react";
import { authClient } from "@/features/auth/client/auth-client";
import { OrgRole } from "@/features/auth/shared/org-role.types";
import { useT } from "@/i18n/use-t";

export function Roster() {
  const ask = useConfirmation();
  const t = useT();
  const { data: team } = authClient.useActiveOrganization();
  const { data: session } = authClient.useSession();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  const [name, setName] = useState("");
  const [blocked, setBlocked] = useState(false);
  const me = team?.members.find((m) => m.userId === session?.user.id);
  if (!team || !me) return null;
  const organizationId = team.id;
  const owner = me.role === OrgRole.OWNER;
  const manager = owner || me.role === OrgRole.ADMIN;
  async function manage(work: () => Promise<unknown>) {
    setBusy(true);
    setError(false);
    setBlocked(false);
    try {
      await work();
      window.location.reload();
    } catch {
      setError(true);
      setBusy(false);
    }
  }
  async function role(memberId: string, admin: boolean) {
    if (!(await ask(t("courses.confirmRole")))) return;
    await manage(async () => {
      const result = await authClient.organization.updateMemberRole({
        memberId,
        organizationId,
        role: admin ? OrgRole.ADMIN : OrgRole.MEMBER,
      });
      if (result.error) throw result.error;
    });
  }
  async function transfer(memberId: string, email: string) {
    if (!(await ask(t("courses.confirmTransfer", { email })))) return;
    await manage(() =>
      apiRequest("/api/courses/ownership/transfer", {
        method: "POST",
        body: JSON.stringify(
          TransferDtoSchema.parse({ teamId: organizationId, memberId }),
        ),
      }),
    );
  }
  async function close() {
    if (!(await ask(t("courses.confirmClose")))) return;
    await manage(async () => {
      try {
        await apiRequest("/api/courses/ownership/close", {
          method: "POST",
          body: JSON.stringify(
            CloseTeamDtoSchema.parse({ teamId: organizationId, name }),
          ),
        });
      } catch (e) {
        setBlocked(true);
        throw e;
      }
    });
  }
  async function depart(target?: { id: string; user: { email: string } }) {
    if (
      !(await ask(
        target
          ? t("courses.confirmRemove", { email: target.user.email })
          : t("courses.confirmLeave"),
      ))
    )
      return;
    setBusy(true);
    setError(false);
    try {
      const result = target
        ? await authClient.organization.removeMember({
            organizationId,
            memberIdOrEmail: target.id,
          })
        : await authClient.organization.leave({ organizationId });
      if (result.error) throw result.error;
      window.location.reload();
    } catch {
      setError(true);
      setBusy(false);
    }
  }
  return (
    <section className="box" id="roster">
      <h2>{team.name}</h2>
      {manager &&
        team.members.map((m) => (
          <div key={m.id} className="row">
            <strong>{m.user.email}</strong>
            <span>
              {m.role === OrgRole.OWNER
                ? t("courses.teamOwner")
                : m.role === OrgRole.ADMIN
                  ? t("courses.inviteAdmin")
                  : t("courses.inviteMember")}
            </span>
            {owner && m.role !== OrgRole.OWNER && (
              <>
                <button
                  className="textButton"
                  disabled={busy}
                  onClick={() => void role(m.id, m.role === OrgRole.MEMBER)}
                >
                  {m.role === OrgRole.ADMIN
                    ? t("courses.revokeAdmin")
                    : t("courses.makeAdmin")}
                </button>
                <button
                  className="textButton"
                  disabled={busy}
                  onClick={() => void transfer(m.id, m.user.email)}
                >
                  {t("courses.transferTeam")}
                </button>
              </>
            )}
            {me.id !== m.id &&
              (m.role === OrgRole.MEMBER ||
                (owner && m.role === OrgRole.ADMIN)) && (
                <button
                  disabled={busy}
                  className="textButton"
                  onClick={() => void depart(m)}
                >
                  {t("courses.removePerson")}
                </button>
              )}
          </div>
        ))}
      {owner ? (
        <>
          <p>{t("courses.mustTransfer")}</p>
          <details className="teams">
            <summary>{t("courses.closeTeam")}</summary>
            <p>{t("courses.closeNote")}</p>
            <label>
              {t("courses.closeName")}
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <button
              className="cta ink"
              disabled={busy || team.name !== name}
              onClick={() => void close()}
            >
              {t("courses.closeConfirm")}
            </button>
          </details>
        </>
      ) : (
        <button
          className="textButton"
          disabled={busy}
          onClick={() => void depart()}
        >
          {t("courses.leaveTeam")}
        </button>
      )}
      {error && (
        <p role="alert">
          {blocked ? t("courses.closeBlocked") : t("courses.failed")}
        </p>
      )}
    </section>
  );
}
