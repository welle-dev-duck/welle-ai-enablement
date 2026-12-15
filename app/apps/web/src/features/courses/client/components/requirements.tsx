import type { ApiSchema } from "@/lib/api.types";
import { useT } from "@/i18n/use-t";
export function Requirements({
  status,
}: {
  status: ApiSchema<"RequirementsDto">;
}) {
  const t = useT();
  const { completion, requirements, version } = status;
  return (
    <section className="requirements" aria-live="polite">
      {completion && (
        <strong>
          {t("courses.completedCourse")} · {completion.completedAt.slice(0, 10)}{" "}
          · {t("courses.assessmentVersion", { version: completion.version })}
        </strong>
      )}
      <h2>
        {completion && completion.version !== version
          ? t("courses.newVersion")
          : t("courses.requirements")}
      </h2>
      <ul>
        {requirements.map((r) => (
          <li key={r.id} data-done={r.satisfied}>
            <span
              aria-label={t(
                r.satisfied ? "courses.finished" : "courses.pendingWork",
              )}
            >
              {r.satisfied ? "✓" : "○"}
            </span>
            {r.exercise ? t("courses.requiredPractice") + " · " : ""}
            {r.title}
            {r.threshold ? " · " + r.threshold + "%" : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
