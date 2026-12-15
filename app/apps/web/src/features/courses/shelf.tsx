import { CourseProgressDtoSchema } from "@/generated/api.schemas";
import { getT } from "@/i18n/server";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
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
      <div className="courseIntro">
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
        <div className="shelf">
          {visible.map((c, index) => {
            const owned = mine.includes(c.slug);
            const state = progress[index];
            return (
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
                  <p>{c.description}</p>
                  {state && (
                    <p className="courseProgress">
                      {state.started
                        ? t("courses.progress", {
                            count: state.completed,
                            total: state.total,
                          })
                        : t("courses.newCourse")}
                    </p>
                  )}
                  {state?.completion && (
                    <p className="courseProgress">
                      {t("courses.completedCourse")} ·{" "}
                      {state.completion.completedAt.slice(0, 10)}
                    </p>
                  )}
                  {state && state.requirements.some((r) => !r.satisfied) && (
                    <p className="remainingWork">
                      {t("courses.pendingWork")} ·{" "}
                      {state.requirements
                        .filter((r) => !r.satisfied)
                        .map(
                          (r) =>
                            (r.exercise
                              ? t("courses.requiredPractice") + " – "
                              : "") +
                            r.title +
                            (r.threshold ? " (" + r.threshold + "%)" : ""),
                        )
                        .join(", ")}
                    </p>
                  )}
                  <div className="cardFoot">
                    <b>
                      {owned
                        ? ownedOnly
                          ? t("courses.openLesson")
                          : t("courses.owned")
                        : forints(c.price)}
                      {!owned && <small> {t("courses.vat")}</small>}
                    </b>
                    <span>
                      {ownedOnly ? t("courses.study") : t("courses.details")}{" "}
                      <ArrowUpRight />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
