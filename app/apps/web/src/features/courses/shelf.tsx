import { CourseProgressDtoSchema } from "@/generated/api.schemas";
import { getT } from "@/i18n/server";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  ListChecks,
} from "lucide-react";
import { courseRead, licensedOffers, catalog, myCourses } from "./server";
import { forints } from "./courses.types";

export async function Shelf({ ownedOnly = false }: { ownedOnly?: boolean }) {
  const t = await getT();

  const [courses, mine] = await Promise.all([
    ownedOnly ? licensedOffers() : catalog(),
    myCourses(),
  ]);
  const visible = courses.filter((c) => !ownedOnly || mine.includes(c.slug));
  const progress = ownedOnly
    ? await Promise.all(
        visible.map((c) =>
          courseRead("/" + c.id + "/progress", CourseProgressDtoSchema),
        ),
      )
    : [];
  return (
    <>
      <div className={ownedOnly ? "courseIntro libraryIntro" : "courseIntro"}>
        <div>
          <p className="eyebrow">
            {ownedOnly ? t("courses.ownLibrary") : t("courses.academy")}
          </p>
          <h1>
            {ownedOnly ? t("courses.library") : t("courses.catalog")}
            <em>.</em>
          </h1>
        </div>
        <p>
          {ownedOnly ? t("courses.libraryIntro") : t("courses.catalogIntro")}
        </p>
      </div>
      {visible.length === 0 ? (
        <section className="box">
          <h2>{t("courses.emptyLibrary")}</h2>
          <p>{t("courses.choose")} </p>
          <Link className="cta" href="/courses">
            {t("courses.catalog")} <ArrowRight />
          </Link>
        </section>
      ) : (
        <div className={ownedOnly ? "shelf libraryShelf" : "shelf"}>
          {visible.map((c, index) => {
            const owned = mine.includes(c.slug);
            const state = progress[index];
            const card = (
              <Link
                prefetch={false}
                key={c.id}
                href={ownedOnly ? "/learn/" + c.slug : "/courses/" + c.slug}
                className={"courseCard " + c.cover}
              >
                <div className="coverArt">
                  <span>{c.label}</span>
                  <svg
                    viewBox="0 0 550 250"
                    fill="none"
                    aria-hidden="true"
                    preserveAspectRatio="none"
                  >
                    <path
                      d={
                        c.cover === "bird"
                          ? "M-5 188 Q96 60 167 130 T300 120 T555 100"
                          : "M-5 215 H120 Q159 215 159 175 V155 Q159 123 198 123 H350 Q385 123 385 90 V75 Q385 45 420 45 H555"
                      }
                      stroke="currentColor"
                      strokeDasharray="5 6"
                    />
                  </svg>
                  <Image
                    unoptimized
                    loading={index === 0 ? "eager" : "lazy"}
                    width={330}
                    height={330}
                    alt=""
                    src={"/assets/" + c.cover + ".webp"}
                  />
                </div>
                <div className="cardBody">
                  <p className="courseMeta">
                    {c.level} <i /> {c.duration}
                  </p>
                  <h2>{c.title}</h2>
                  {ownedOnly ? (
                    <>
                      {state?.completion && (
                        <p className="courseProgress">
                          {t("courses.completedCourse")} ·{" "}
                          {state.completion.completedAt.slice(0, 10)}
                        </p>
                      )}
                      <div className="cardFoot">
                        {state && (
                          <p>
                            {state.started
                              ? t("courses.progress", {
                                  count: state.completed,
                                  total: state.total,
                                })
                              : t("courses.newCourse")}
                          </p>
                        )}
                        <span>
                          {t("courses.study")} <ArrowUpRight />
                        </span>
                      </div>
                      {state && state.total > 0 && (
                        <progress
                          aria-label={c.title}
                          value={state.completed}
                          max={state.total}
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <p>{c.description}</p>
                      <div className="cardFoot">
                        <b>
                          {owned ? t("courses.owned") : forints(c.price)}
                          {!owned && <small> {t("courses.vat")}</small>}
                        </b>
                        <span>
                          {t("courses.details")} <ArrowUpRight />
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </Link>
            );
            if (!ownedOnly) return card;
            const pending =
              state?.requirements.filter((r) => !r.satisfied) ?? [];
            return (
              <div className="libraryTile" key={c.id}>
                {card}
                {pending.length > 0 && (
                  <details className="remainingWork">
                    <summary>
                      <ListChecks size={18} />
                      {t("courses.pendingWork")} ({pending.length})
                      <ChevronDown size={17} />
                    </summary>
                    <ol>
                      {pending.map((r) => (
                        <li key={r.id}>
                          {r.exercise && (
                            <strong>{t("courses.requiredPractice")} · </strong>
                          )}
                          {r.title}
                          {r.threshold != null && (
                            <strong> ({r.threshold}%)</strong>
                          )}
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
