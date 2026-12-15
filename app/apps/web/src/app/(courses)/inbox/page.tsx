import { pageCursor } from "@/features/courses/server/cursor";
import { Bell } from "lucide-react";
import { NoticeList } from "@/features/courses/client/components/notice-list";
import { ReadNotices } from "@/features/courses/client/components/notice-bell";
import "./inbox.css";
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
        <NoticeList items={inbox.data} />
      ) : (
        <p className="noticeEmpty">
          <Bell size={24} aria-hidden="true" />
          {t("courses.emptyInbox")}
        </p>
      )}
      {inbox && (
        <ReadNotices
          ids={inbox.data.filter((item) => item.unread).map((item) => item.id)}
        />
      )}
      {inbox && <Paging section="inbox" page={inbox.pagination} />}
    </section>
  );
}
