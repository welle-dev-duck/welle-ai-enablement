import { z } from "zod";
import { getT } from "@/i18n/server";
import { randomUUIDv7 } from "node:crypto";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { bySlug, myCourses, courseRead } from "@/features/courses/server";
import { redirect } from "next/navigation";
import { OrderDtoSchema } from "@/generated/api.schemas";
import { getSession } from "@/features/auth/server/get-session";
import { Checkout } from "@/features/courses/actions";
import { signInUrl } from "@/lib/course-hosts";

export default async function Details({
  params,
  searchParams,
}: {
  searchParams: Promise<{
    seats?: string;
    confirmation?: string;
    request?: string;
  }>;
  params: Promise<{ slug: string }>;
}) {
  const t = await getT();

  const { slug } = await params;
  const { seats, confirmation, request } = await searchParams;
  const seatRequest = z.uuidv7().safeParse(request);
  const session = await getSession();
  const pending = z.uuidv7().safeParse(confirmation);
  if (session && pending.success) {
    const receipt = await courseRead(
      "/orders/receipt/" + pending.data,
      OrderDtoSchema,
      "empty",
    );
    if (receipt)
      redirect(
        "/orders?receipt=" + receipt.requestId + "#" + receipt.requestId,
      );
  }
  const [c, mine] = await Promise.all([bySlug(slug), myCourses()]);
  const owned = mine.includes(c.slug);
  return (
    <>
      <Link className="back" href="/courses">
        <ArrowLeft /> {t("courses.catalog")}{" "}
      </Link>
      <div className="columns">
        <article>
          <p className="eyebrow">
            {c.label} · {c.level}
          </p>
          <h1>{c.title}</h1>
          <p className="lead">{c.description}</p>
          <p>
            {c.duration} {t("courses.language", { language: c.language })}
          </p>
          <p>{c.prerequisite}</p>
          <p className="pilot">
            {t("courses.lessonCount", { count: c.lessonCount })}{" "}
          </p>
          {owned && (
            <Link className="cta" href={"/learn/" + c.slug}>
              {t("courses.resume")} <ArrowRight />
            </Link>
          )}
          <h2>{t("courses.syllabus")}</h2>
          <ol className="syllabus">
            {c.chapters.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ol>
        </article>
        <Checkout
          seats={
            typeof seats === "string" && /^(?:[1-9][0-9]?|100)$/.test(seats)
              ? seats
              : undefined
          }
          course={c}
          requestId={pending.success ? pending.data : randomUUIDv7()}
          confirmation={pending.success ? pending.data : undefined}
          buyerEmail={session?.user.email}
          seatRequestId={seatRequest.success ? seatRequest.data : undefined}
          owned={owned}
          login={session ? null : signInUrl("/courses/" + c.slug)}
        />
      </div>
    </>
  );
}
