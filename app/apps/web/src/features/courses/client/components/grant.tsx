"use client";
import { useConfirmation } from "./confirmation";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api-client";
import { GrantDtoSchema } from "@/generated/api.schemas";
import { useT } from "@/i18n/use-t";
export function Grant({
  userId,
  email,
  options,
}: {
  userId: string;
  email: string;
  options: { id: string; title: string }[];
}) {
  const ask = useConfirmation();
  const t = useT(),
    router = useRouter();
  const [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false);
  if (!options.length) return null;
  return (
    <form
      className="teams"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const input = GrantDtoSchema.safeParse({
          userId,
          ...Object.fromEntries(new FormData(form)),
        });
        if (!input.success) return setFailed(true);
        const course = options.find((c) => c.id === input.data.courseId);
        if (
          !course ||
          !(await ask(
            t("courses.grantConfirm", { email, course: course.title }),
          ))
        )
          return;
        setBusy(true);
        setFailed(false);
        try {
          await apiRequest("/api/courses/staff/grant", {
            method: "POST",
            body: JSON.stringify(input.data),
          });
          form.reset();
          router.refresh();
        } catch {
          setFailed(true);
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        {t("courses.grantCourse")}
        <select name="courseId">
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("courses.grantReason")}
        <input name="reason" maxLength={500} required />
      </label>
      <button className="cta ink" disabled={busy}>
        {t("courses.grantSubmit")}
      </button>
      {failed && <p role="alert">{t("courses.failed")}</p>}
    </form>
  );
}
