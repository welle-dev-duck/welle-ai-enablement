import { signInUrl } from "@/lib/course-hosts";
import { getT } from "@/i18n/server";
import { z } from "zod";
import Link from "next/link";
import { redirect } from "next/navigation";
import { courseRead, requireLearner } from "@/features/courses/server";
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
  const valid = z.uuidv7().safeParse(link).success;
  const info = valid
    ? await courseRead("/claims/" + link, ClaimPreviewDtoSchema, "empty")
    : null;
  if (!info?.available && !info?.owned) {
    const reason = !valid
      ? t("courses.invalidLink")
      : !info
        ? t("courses.inactiveLink")
        : info.disabled
          ? t("courses.disabledLink")
          : t("courses.noSeats");
    return (
      <section className="box compact">
        <h2>{reason}</h2>
        <p>{t("courses.requestLink")}</p>
        <Link href="/library">{t("courses.library")}</Link>
      </section>
    );
  }
  if (info.owned) redirect("/learn/" + info.course);

  return (
    <section className="box compact">
      <p className="eyebrow">{t("courses.activate")}</p>
      <h2>{info.title}</h2>
      <p>
        <strong>{session.user.email}</strong>
        <br />
        {t("courses.confirmAccount")}{" "}
      </p>
      <a href={signInUrl("/redeem/" + link) + "&reauth=1"}>
        {t("courses.changeAccount")}
      </a>
      <p>{t("courses.externalClaim")}</p>
      <p>{t("courses.memberReporting")}</p>
      <p>{t("courses.privateReporting")}</p>
      <Claim link={link} account={session.user.id} />
    </section>
  );
}
