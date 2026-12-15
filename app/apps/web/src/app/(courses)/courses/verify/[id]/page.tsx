import { z } from "zod";
import { getT } from "@/i18n/server";
import { CertificateVerificationDtoSchema } from "@/generated/api.schemas";
import { courseRead } from "@/features/courses/server";
import { BadgeCheck, CircleX } from "lucide-react";

export default async function Verify({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getT();
  const item = z.uuidv7().safeParse(id).success
    ? await courseRead(
        "/certificates/" + id,
        CertificateVerificationDtoSchema,
        "empty",
      )
    : null;
  return (
    <section className="verification box">
      {item?.valid ? (
        <>
          <BadgeCheck size={52} />
          <h1>{t("courses.validCertificate")}</h1>
          <p>{item.name}</p>
          <p>{item.course}</p>
          <small>
            {t("courses.certificateDate")} · {item.date}
          </small>
        </>
      ) : (
        <>
          <CircleX size={52} />
          <h1>{t("courses.invalidCertificate")}</h1>
          <p>{t("courses.invalidHelp")}</p>
        </>
      )}
    </section>
  );
}
