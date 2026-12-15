"use client";
import { useConfirmation } from "./confirmation";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api-client";
import { StaffAccessDtoSchema } from "@/generated/api.schemas";
import type { ApiSchema } from "@/lib/api.types";
import { useT } from "@/i18n/use-t";
export function StaffAccess({
  account,
}: {
  account: Pick<
    ApiSchema<"SupportAccountDto">,
    "id" | "email" | "role" | "suspended"
  >;
}) {
  const ask = useConfirmation();
  const t = useT(),
    router = useRouter();
  const [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false);
  const labels = {
    support: t("courses.grantSupport"),
    super: t("courses.grantSuper"),
    revoke: t("courses.revokeStaff"),
    suspend: t("courses.suspendUser"),
    restore: t("courses.restoreUser"),
  };
  async function submit(action: keyof typeof labels) {
    if (
      !(await ask(
        t("courses.confirmStaff", {
          email: account.email,
          action: labels[action],
        }),
      ))
    )
      return;
    setBusy(true);
    setFailed(false);
    try {
      await apiRequest("/api/courses/staff/access", {
        method: "POST",
        body: JSON.stringify(
          StaffAccessDtoSchema.parse({ userId: account.id, action }),
        ),
      });
      router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  const button = (action: keyof typeof labels) => (
    <button
      type="button"
      className="textButton"
      disabled={busy}
      onClick={() => void submit(action)}
    >
      {labels[action]}
    </button>
  );
  return (
    <div className="row">
      {account.role !== "support" && button("support")}
      {account.role !== "super" && button("super")}
      {account.role && button("revoke")}
      {button(account.suspended ? "restore" : "suspend")}
      {failed && <p role="alert">{t("courses.failed")}</p>}
    </div>
  );
}
