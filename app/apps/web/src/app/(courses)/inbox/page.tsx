import { pageCursor } from "@/features/courses/server/cursor";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { InboxDtoSchema } from "@/generated/api.schemas";
import { courseRead, requireLearner } from "@/features/courses/server";
import { Paging } from "@/features/courses/server/components/receipts";
export default async function Inbox({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireLearner("/inbox");
  const t = await getT(),
    query = await searchParams;
  const suffix = pageCursor(query);
  const inbox = await courseRead("/notices" + suffix, InboxDtoSchema);
  return (
    <section id="inbox">
      <h1>{t("courses.inbox")}</h1>
      {inbox?.data.length ? (
        inbox.data.map((item) => (
          <article key={item.id} className="box">
            <time dateTime={item.createdAt}>
              {new Date(item.createdAt).toLocaleString("hu-HU", {
                timeZone: "Europe/Budapest",
              })}
            </time>
            <h2>
              <Link prefetch={false} href={item.href}>
                {item.subject}
              </Link>
            </h2>
            <p>{item.detail}</p>
          </article>
        ))
      ) : (
        <p>{t("courses.emptyInbox")}</p>
      )}
      {inbox && <Paging section="inbox" page={inbox.pagination} />}
    </section>
  );
}
