import Link from "next/link";
import {
  Award,
  Bell,
  BookOpen,
  ChevronRight,
  ReceiptText,
  Users,
} from "lucide-react";
import type { ApiSchema } from "@/lib/api.types";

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

export function NoticeList({
  items,
  compact = false,
}: {
  items: ApiSchema<"NoticeDto">[];
  compact?: boolean;
}) {
  const prefix = compact ? "recent-" : "";
  return (
    <ul className={compact ? "recentNotices" : "noticeList"}>
      {items.map((item) => {
        const Icon = noticeIcon(item.href);
        return (
          <li key={item.id}>
            <Link
              prefetch={false}
              href={item.href}
              aria-labelledby={prefix + "notice-" + item.id}
              aria-describedby={prefix + "detail-" + item.id}
            >
              <span className="noticeIcon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="noticeText">
                <strong id={prefix + "notice-" + item.id}>
                  {item.subject}
                </strong>
                <span id={prefix + "detail-" + item.id}>{item.detail}</span>
              </span>
              <time dateTime={item.createdAt}>
                {noticeDate.format(new Date(item.createdAt))}
              </time>
              {!compact && (
                <ChevronRight
                  className="noticeArrow"
                  size={19}
                  aria-hidden="true"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
