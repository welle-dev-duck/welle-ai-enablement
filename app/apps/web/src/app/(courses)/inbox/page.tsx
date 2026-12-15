import { pageCursor } from "@/features/courses/server/cursor";
import Link from "next/link";
import {
  Award,
  Bell,
  BookOpen,
  ChevronRight,
  ReceiptText,
  Users,
} from "lucide-react";
import { ReadNotices } from "@/features/courses/client/components/notice-bell";
import "./inbox.css";
import { getT } from "@/i18n/server";
import { InboxDtoSchema } from "@/generated/api.schemas";
import { courseRead, requireLearner } from "@/features/courses/server";
import { Paging } from "@/features/courses/server/components/receipts";

const noticeDate = new Intl.DateTimeFormat("hu-HU", {
  timeZone: "Europe/Budapest",
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function noticeIcon(href: string) {
  if (href.startsWith("/learn/")) return BookOpen;
  if (href.startsWith("/orders")) return ReceiptText;
  if (href.startsWith("/library")) return Award;
  if (href.startsWith("/team") || href.includes("/auth/invitation/"))
    return Users;
  return Bell;
}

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
        <ul className="noticeList">
          {inbox.data.map((item) => {
            const Icon = noticeIcon(item.href);
            return (
              <li key={item.id}>
                <Link
                  prefetch={false}
                  href={item.href}
                  aria-labelledby={"notice-" + item.id}
                  aria-describedby={"detail-" + item.id}
                >
                  <span className="noticeIcon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span className="noticeText">
                    <strong id={"notice-" + item.id}>{item.subject}</strong>
                    <span id={"detail-" + item.id}>{item.detail}</span>
                  </span>
                  <time dateTime={item.createdAt}>
                    {noticeDate.format(new Date(item.createdAt))}
                  </time>
                  <ChevronRight
                    className="noticeArrow"
                    size={19}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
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
