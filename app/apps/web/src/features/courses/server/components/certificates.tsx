import { pageCursor } from "@/features/courses/server/cursor";
import Link from "next/link";
import { z } from "zod";
import { getT } from "@/i18n/server";
import { CertificatePageDtoSchema } from "@/generated/api.schemas";
import { courseRead } from "../../server";
import { Paging } from "./receipts";

export async function Certificates({
  query,
}: {
  query: Record<string, string | string[] | undefined>;
}) {
  const t = await getT();
  const target = z.uuidv7().safeParse(query.completion ?? query.certificate);
  const suffix = target.success
    ? "?credential=" + target.data
    : pageCursor(query);
  const page = await courseRead(
    "/certificates" + suffix,
    CertificatePageDtoSchema,
  );
  if (!page) return null;
  return (
    <section className="certificates" id="certificates">
      <h2>
        {query.completion && page.data.length
          ? t("courses.completedCourse")
          : t("courses.certificates")}
      </h2>
      {target.success && (
        <Link href="/library#certificates">{t("courses.certificates")}</Link>
      )}
      <p>
        {t(
          page.data.length ? "courses.verifyHelp" : "courses.certificateEmpty",
        )}
      </p>
      {page.data.map((c) => (
        <article className="certificate" key={c.id}>
          <div>
            <small>
              {c.date} ·{" "}
              {t("courses.assessmentVersion", { version: c.version })}
            </small>
            <h3>{c.course}</h3>
          </div>
          {c.valid && !c.ready ? (
            <p>{t("courses.certificateWaiting")}</p>
          ) : c.valid ? (
            <>
              <a
                className="cta ink"
                href={"/api/courses/certificates/" + c.id + "/pdf"}
                download
              >
                {t("courses.downloadCertificate")}
              </a>
              <Link className="textButton" href={"/courses/verify/" + c.id}>
                {t("courses.verifyCertificate")}
              </Link>
            </>
          ) : (
            <Link href="/profile">{t("courses.certificateNeedsName")}</Link>
          )}
        </article>
      ))}
      <Paging page={page.pagination} section="certificates" />
    </section>
  );
}
