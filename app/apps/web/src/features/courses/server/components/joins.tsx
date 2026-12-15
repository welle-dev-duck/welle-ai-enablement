import { z } from "zod";
import { pageCursor } from "@/features/courses/server/cursor";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { courseRead } from "../../server";
import { JoinPageDtoSchema } from "@/generated/api.schemas";
import { JoinAction } from "../../client/components/joins";
import { Paging } from "./receipts";
export async function Joins({
  query,
  manager = false,
}: {
  query: Record<string, string | string[] | undefined>;
  manager?: boolean;
}) {
  const section = manager ? "applications" : "joins";
  const request = z
    .uuidv7()
    .safeParse(manager ? query.application : query.decision);
  const suffix = request.success
    ? "?request=" + request.data
    : query.section !== section
      ? ""
      : pageCursor(query);
  const page = await courseRead(
    (manager ? "/joins/team" : "/joins") + suffix,
    JoinPageDtoSchema,
  );
  if (!page) return null;
  const t = await getT();
  return (
    <section id={section} className="box">
      <h2>{manager ? t("courses.applications") : t("courses.joinTitle")}</h2>
      {request.success ? (
        <Link href="/team">{t("courses.myTeam")}</Link>
      ) : (
        <JoinAction manager={manager} />
      )}
      {page.data.map((row) => (
        <div key={row.id} className="row">
          <strong>{manager ? row.email : row.team}</strong>
          <time>
            {new Date(row.createdAt).toLocaleDateString("hu-HU", {
              timeZone: "Europe/Budapest",
            })}
          </time>
          <span>
            {row.status === "pending"
              ? t("courses.joinPending")
              : row.status === "approved"
                ? t("courses.joinApproved")
                : t("courses.joinRejected")}
          </span>
          {manager && row.status === "pending" && (
            <JoinAction request={row.id} />
          )}
        </div>
      ))}
      <Paging page={page.pagination} section={section} />
    </section>
  );
}
