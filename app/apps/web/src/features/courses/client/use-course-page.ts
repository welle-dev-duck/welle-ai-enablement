"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { z } from "zod";
import { apiJson } from "@/lib/api-client";

// CoursesLayout scopes the cache to the signed-in user and active team.
export function useCoursePage<T>(
  url: string,
  schema: z.ZodType<T>,
  open: boolean,
) {
  const [filter, setFilter] = useState("");
  const query = useQuery({
    queryKey: ["courses", url, filter],
    queryFn: ({ signal }) => apiJson(url + filter, schema, { signal }),
    enabled: open,
    staleTime: 0,
    retry: false,
  });
  async function load(next = "") {
    if (next === filter) await query.refetch();
    else setFilter(next);
  }
  return {
    data: query.data,
    loading: query.isFetching,
    error: query.isError,
    load,
  };
}
