"use client";
import { ErrorToast } from "@/components/ui/error-toast";
import { useCursorListQuery } from "@/hooks/use-cursor-list-query";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { authClient } from "@/features/auth/client/auth-client";
import { ProjectPageResponseDtoSchema } from "@/generated/api.schemas";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { workspaceRequest } from "@/lib/workspace-api";

export function WorkspaceRelatedProjects({
  customerId,
}: {
  customerId: string;
}) {
  const t = useTranslations("quotes");
  const { data: organization } = authClient.useActiveOrganization();
  const { window, next, previous } = useCursorListQuery("projects-", []);
  const query = useQuery({
    queryKey: [
      "workspace",
      organization?.id,
      "projects",
      { customerId, ...window, status: "all" },
    ],
    queryFn: ({ signal }) =>
      workspaceRequest(
        "projects?" +
          new URLSearchParams({
            customerId,
            ...window,
            status: "all",
          }),
        ProjectPageResponseDtoSchema,
        { signal },
      ),
    enabled: Boolean(organization?.id),
  });
  return (
    <section className="space-y-4">
      <h2 className="font-heading text-lg font-semibold">
        {t("projects.title")}
      </h2>
      {query.isError ? (
        <>
          <ErrorToast message={t("requestError")} />
          <Button variant="outline" onClick={() => void query.refetch()}>
            {t("retry")}
          </Button>
        </>
      ) : query.isPending ? (
        <p role="status">{t("loading.options")}</p>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("name")}</TableHead>
                <TableHead>{t("site")}</TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead className="text-right">{t("quotes")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.data.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="whitespace-normal">
                    <Link
                      href={"/app/project-detail?id=" + project.id}
                      className="font-medium hover:underline"
                    >
                      {project.name}
                    </Link>
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    {project.site || "—"}
                  </TableCell>
                  <TableCell>
                    {t(project.archived ? "archived" : "active")}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {project.quoteCount}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!query.data.data.length && (
            <p className="py-4 text-sm text-muted-foreground">{t("empty")}</p>
          )}
          <div className="flex items-center gap-3 text-sm">
            <Button
              size="sm"
              variant="outline"
              disabled={!query.data.pagination.previous_cursor}
              onClick={() => previous(query.data.pagination.previous_cursor)}
            >
              {t("back")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!query.data.pagination.next_cursor}
              onClick={() => next(query.data.pagination.next_cursor)}
            >
              {t("next")}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
