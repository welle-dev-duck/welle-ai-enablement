"use client";
import { useConfirmation } from "./confirmation";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiJson } from "@/lib/api-client";
import { ReplacedDtoSchema } from "@/generated/api.schemas";
import { useT } from "@/i18n/use-t";
export function StaffLink({
  order,
  origin,
}: {
  order: string;
  origin: string;
}) {
  const ask = useConfirmation();
  const t = useT(),
    router = useRouter();
  const [link, setLink] = useState(""),
    [failed, setFailed] = useState(false),
    [busy, setBusy] = useState(false);
  async function replace() {
    if (!(await ask(t("courses.staffReplaceConfirm")))) return;
    setBusy(true);
    setFailed(false);
    setLink("");
    try {
      const value = await apiJson(
        "/api/courses/staff/replace/" + order,
        ReplacedDtoSchema,
        { method: "POST" },
      );
      setLink(origin + "/redeem/" + value.link);
      router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="teams">
      <button
        className="textButton"
        disabled={busy}
        onClick={() => void replace()}
      >
        {t("courses.staffRotate")}
      </button>
      {link && (
        <label>
          {t("courses.staffResult")}
          <input readOnly value={link} onFocus={(e) => e.target.select()} />
        </label>
      )}
      {failed && <p role="alert">{t("courses.failed")}</p>}
    </div>
  );
}
