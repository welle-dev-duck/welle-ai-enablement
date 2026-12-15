"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Bell } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  InboxDtoSchema,
  NoticeStatusDtoSchema,
  ReadNoticesDtoSchema,
} from "@/generated/api.schemas";
import { apiJson, apiRequest } from "@/lib/api-client";
import { useT } from "@/i18n/use-t";
import { HeaderDropdown } from "./header-dropdown";
import { NoticeList } from "./notice-list";

const queryKey = ["courses", "notices", "status"] as const;

export function NoticeBell({ inInbox }: { inInbox: boolean }) {
  const t = useT();
  const { data } = useQuery({
    queryKey,
    queryFn: ({ signal }) =>
      apiJson("/api/courses/notices/status", NoticeStatusDtoSchema, { signal }),
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: 60_000,
    retry: 1,
  });
  const label = data?.hasUnread ? t("courses.inboxUnread") : t("courses.inbox");
  return (
    <HeaderDropdown
      className="noticeDropdown"
      trigger={
        <summary
          className="noticeBell"
          role="button"
          aria-label={label}
          title={label}
          data-active={inInbox}
          data-unread={data?.hasUnread}
        >
          <Bell size={21} strokeWidth={1.8} aria-hidden="true" />
        </summary>
      }
    >
      <div className="noticePanel">
        <strong className="noticeHeading">{t("courses.inbox")}</strong>
        <RecentNotices />
        <Link className="noticeAll" href="/inbox" prefetch={false}>
          {t("courses.allNotices")} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </HeaderDropdown>
  );
}

function RecentNotices() {
  const t = useT();
  const { data, isPending } = useQuery({
    queryKey: ["courses", "notices", "recent"],
    queryFn: ({ signal }) =>
      apiJson("/api/courses/notices?limit=5", InboxDtoSchema, { signal }),
    gcTime: 0,
    retry: 1,
  });
  const unreadIds = useMemo(
    () => data?.data.filter((item) => item.unread).map((item) => item.id) ?? [],
    [data],
  );
  if (!data || !data.data.length)
    return (
      <p className="noticeMessage" role="status">
        {isPending
          ? t("courses.loadingNotices")
          : data
            ? t("courses.emptyInbox")
            : t("courses.noticesFailed")}
      </p>
    );
  return (
    <>
      <NoticeList items={data.data} compact />
      <ReadNotices ids={unreadIds} />
    </>
  );
}

// Only acknowledge the rendered page, never a prefetched route or a background tab.
export function ReadNotices({ ids }: { ids: string[] }) {
  const client = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: (ids: string[]) =>
      apiRequest<void>("/api/courses/notices/read", {
        method: "POST",
        body: JSON.stringify(ReadNoticesDtoSchema.parse({ ids })),
        keepalive: true,
      }),
    retry: 1,
    onSuccess: async () => {
      await client.cancelQueries({ queryKey });
      await client.invalidateQueries({ queryKey });
    },
  });
  useEffect(() => {
    if (!ids.length) return;
    function acknowledge() {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", acknowledge);
      mutate(ids);
    }
    document.addEventListener("visibilitychange", acknowledge);
    acknowledge();
    return () => document.removeEventListener("visibilitychange", acknowledge);
  }, [ids, mutate]);
  return null;
}
