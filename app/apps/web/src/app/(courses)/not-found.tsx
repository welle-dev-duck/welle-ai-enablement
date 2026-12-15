import { getT } from "@/i18n/server";
import Link from "next/link";
export default async function Missing() {
  const t = await getT();

  return (
    <section className="box compact">
      <h2>{t("courses.missing")}</h2>
      <p>{t("courses.askForLink")}</p>
      <Link href="/courses">{t("courses.catalog")}</Link>
    </section>
  );
}
