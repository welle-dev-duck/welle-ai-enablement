"use client";
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  useQueryStates,
} from "nuqs";
export function useListQuery(
  prefix = "",
  defaultStatus: string[] = ["active"],
) {
  const [state, set] = useQueryStates(
    {
      search: parseAsString.withDefault(""),
      page: parseAsInteger.withDefault(1),
      status: parseAsArrayOf(parseAsString).withDefault(defaultStatus),
      stage: parseAsArrayOf(parseAsString).withDefault([]),
    },
    {
      urlKeys: {
        search: prefix + "search",
        page: prefix + "page",
        status: prefix + "status",
        stage: prefix + "stage",
      },
      history: "replace",
    },
  );
  return {
    ...state,
    page: Math.max(1, state.page),
    setSearch: (search: string) => void set({ search, page: 1 }),
    setPage: (page: number) => void set({ page }),
    setStatus: (status: string[]) => void set({ status, page: 1 }),
    setStage: (stage: string[]) => void set({ stage, page: 1 }),
  };
}
