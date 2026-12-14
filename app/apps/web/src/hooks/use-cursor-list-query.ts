"use client";

import { parseAsArrayOf, parseAsString, useQueryStates } from "nuqs";

export function useCursorListQuery(
  prefix = "",
  defaultStatus: string[] = ["active"],
) {
  const [state, set] = useQueryStates(
    {
      search: parseAsString.withDefault(""),
      cursor: parseAsString,
      before: parseAsString,
      status: parseAsArrayOf(parseAsString).withDefault(defaultStatus),
      stage: parseAsArrayOf(parseAsString).withDefault([]),
    },
    {
      urlKeys: {
        search: prefix + "search",
        cursor: prefix + "cursor",
        before: prefix + "before",
        status: prefix + "status",
        stage: prefix + "stage",
      },
      history: "replace",
    },
  );
  const first = { cursor: null, before: null };
  return {
    search: state.search,
    status: state.status,
    stage: state.stage,
    window: {
      ...(state.cursor ? { cursor: state.cursor } : {}),
      ...(state.before ? { before: state.before } : {}),
    },
    setSearch: (search: string) => void set({ search, ...first }),
    setStatus: (status: string[]) => void set({ status, ...first }),
    setStage: (stage: string[]) => void set({ stage, ...first }),
    next: (cursor: string | null) => void set({ cursor, before: null }),
    previous: (before: string | null) => void set({ cursor: null, before }),
  };
}
