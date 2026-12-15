"use client";
import { useQuery } from "@tanstack/react-query";
import { CourseProgressDtoSchema } from "@/generated/api.schemas";
import { apiJson } from "@/lib/api-client";
import type { ApiSchema } from "@/lib/api.types";

export function useCourseProgress(
  course: string,
  lessonId: string,
  initialData: ApiSchema<"PlayerDto">["status"],
) {
  const {
    data: status,
    isError: stale,
    refetch,
  } = useQuery({
    queryKey: ["courses", course, "progress", lessonId],
    queryFn: ({ signal }) =>
      apiJson("/api/courses/" + course + "/progress", CourseProgressDtoSchema, {
        signal,
      }),
    initialData,
    staleTime: 0,
    retry: false,
  });
  async function refresh() {
    await refetch();
  }
  return { status, stale, refresh };
}

export function finalAvailable(
  status: ApiSchema<"RequirementsDto">,
  finalId: string,
) {
  return status.requirements.every((r) => r.id === finalId || r.satisfied);
}
