import { getT } from "@/i18n/server";
import { z } from "zod";
import Link from "next/link";
import { redirect } from "next/navigation";
import { bySlug, courseRead, requireLearner } from "@/features/courses/server";
import { ClaimPreviewDtoSchema } from "@/generated/api.schemas";
import { Claim } from "@/features/courses/actions";
export default async function Redeem({
  params,
}: {
  params: Promise<{ link: string }>;
}) {
  const t = await getT();

  const { link } = await params;
  const session = await requireLearner("/redeem/" + link);
  if (!z.uuidv7().safeParse(link).success)
    return <h2>{t("courses.invalidLink")}</h2>;
  const info = await courseRead("/claims/" + link, ClaimPreviewDtoSchema);
  if (!info?.available && !info?.owned)
    return (
      <section className="box compact">
        <h2>{t("courses.inactiveLink")}</h2>
        <p>{t("courses.requestLink")}</p>
        <Link href="/library">{t("courses.library")}</Link>
      </section>
    );
  if (info.owned) redirect("/learn/" + info.course);
  const course = await bySlug(info.course);
  return (
    <section className="box compact">
      <p className="eyebrow">{t("courses.activate")}</p>
      <h2>{course.title}</h2>
      <p>
        <strong>{session.user.email}</strong>
        <br />
        {t("courses.confirmAccount")}{" "}
      </p>
      <p>{t("courses.externalClaim")} </p>
      <Claim link={link} course={course.slug} />
    </section>
  );
}
