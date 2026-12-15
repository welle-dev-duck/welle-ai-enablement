"use client";
import { useConfirmation } from "./confirmation";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/i18n/use-t";
import { apiRequest } from "@/lib/api-client";
import { PublicationDtoSchema } from "@/generated/api.schemas";
import type { ApiSchema } from "@/lib/api.types";
import { forints } from "../../courses.types";

export function Publication({
  course,
}: {
  course: ApiSchema<"CourseSummaryDto">;
}) {
  const ask = useConfirmation();
  const t = useT(),
    router = useRouter();
  const [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false);
  return (
    <form
      className="teams"
      aria-label={course.title}
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const input = PublicationDtoSchema.safeParse({
          courseId: course.id,
          version: course.version,
          price: Number(data.get("price")),
          listed: data.has("listed"),
        });
        if (!input.success) return setFailed(true);
        const status = input.data.listed
          ? t("courses.listed")
          : t("courses.unlisted");
        if (
          !(await ask(
            t("courses.publishConfirm", {
              title: course.title,
              version: course.contentVersion,
              price: forints(input.data.price),
              status,
            }),
          ))
        )
          return;
        setBusy(true);
        setFailed(false);
        try {
          await apiRequest("/api/courses/staff/catalog", {
            method: "POST",
            body: JSON.stringify(input.data),
          });
          router.refresh();
        } catch {
          setFailed(true);
        } finally {
          setBusy(false);
        }
      }}
    >
      <strong>
        {course.title} · v{course.contentVersion} · {forints(course.price)}
      </strong>
      <label>
        {t("courses.netPrice")}
        <input
          type="number"
          min={1}
          max={10000000}
          required
          name="price"
          defaultValue={course.price}
        />
      </label>
      <label>
        <input name="listed" type="checkbox" defaultChecked={course.listed} />
        {t("courses.listed")}
      </label>
      <button className="cta ink" disabled={busy}>
        {t("courses.publishOffer")}
      </button>
      {failed && <p role="alert">{t("courses.failed")}</p>}
    </form>
  );
}
