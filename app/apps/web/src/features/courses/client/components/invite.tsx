"use client";
import { useState } from "react";
import { authClient } from "@/features/auth/client/auth-client";
import { InviteMemberSchema } from "@/features/organization/client/member.schemas";
import { OrgRole } from "@/features/auth/shared/org-role.types";
import { useT } from "@/i18n/use-t";
export function Invite({ owner }: { owner: boolean }) {
  const t = useT();
  const { data: active } = authClient.useActiveOrganization();
  const [state, setState] = useState<"idle" | "pending" | "sent" | "failed">(
    "idle",
  );
  if (!active) return null;
  return (
    <form
      className="teams"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = InviteMemberSchema.safeParse(
          Object.fromEntries(new FormData(form)),
        );
        if (!data.success) return setState("failed");
        setState("pending");
        try {
          const response = await authClient.organization.inviteMember({
            ...data.data,
            organizationId: active.id,
          });
          if (response.error) throw response.error;
          form.reset();
          setState("sent");
        } catch {
          setState("failed");
        }
      }}
    >
      <h2>{t("courses.inviteTitle")}</h2>
      <p className="inviteHelp">{t("courses.teamHint")}</p>
      <label>
        {t("courses.inviteAddress")}
        <input
          type="email"
          name="email"
          autoComplete="off"
          maxLength={254}
          required
        />
      </label>
      <label>
        {t("courses.inviteAs")}
        <select name="role">
          <option value={OrgRole.MEMBER}>{t("courses.inviteMember")}</option>
          {owner && (
            <option value={OrgRole.ADMIN}>{t("courses.inviteAdmin")}</option>
          )}
        </select>
      </label>
      <button className="cta ink" disabled={state === "pending"}>
        {t("courses.inviteSend")}
      </button>
      {state === "sent" && <p role="status">{t("courses.inviteSent")}</p>}
      {state === "failed" && <p role="alert">{t("courses.inviteFailed")}</p>}
    </form>
  );
}
