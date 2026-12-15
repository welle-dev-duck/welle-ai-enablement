"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  NoticeStatusDtoSchema,
  ReadNoticesDtoSchema,
} from "@/generated/api.schemas";
import { apiJson, apiRequest } from "@/lib/api-client";
import { useT } from "@/i18n/use-t";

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
    <Link
      className="noticeBell"
      href="/inbox"
      prefetch={false}
      aria-label={label}
      title={label}
      aria-current={inInbox ? "page" : undefined}
      data-unread={data?.hasUnread}
    >
      <Bell size={21} strokeWidth={1.8} aria-hidden="true" />
    </Link>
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
