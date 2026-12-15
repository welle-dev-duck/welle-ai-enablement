import { z } from "zod";
import { SwitchForRequest } from "@/features/courses/client/components/joins";
import { Report } from "@/features/courses/server/components/report";
import { Roster } from "@/features/courses/client/components/roster";
import { Joins } from "@/features/courses/server/components/joins";
import { getT } from "@/i18n/server";
import { courseOrigin } from "@/lib/course-hosts";
import { TeamArea } from "@/features/courses/actions";
import { catalog, courseRead, requireLearner } from "@/features/courses/server";
import { BatchDtoSchema } from "@/generated/api.schemas";
import { TeamBilling } from "@/features/courses/server/components/team-billing";
export default async function Team({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = await getT();

  const query = await searchParams;
  const team = z.uuidv7().safeParse(query.team),
    app = z.uuidv7().safeParse(query.application),
    decision = z.uuidv7().safeParse(query.decision);
  const target =
    team.success && app.success
      ? "/team?team=" + team.data + "&application=" + app.data
      : decision.success
        ? "/team?decision=" + decision.data
        : "/team";
  const session = await requireLearner(target);
  if (
    team.success &&
    app.success &&
    session.session.activeOrganizationId !== team.data
  )
    return <SwitchForRequest teamId={team.data} />;
  const items = session.session.activeOrganizationId
    ? await courseRead("/batches", BatchDtoSchema.array())
    : null;
  return (
    <>
      <h1>{t("courses.myTeam")}</h1>
      <TeamArea origin={courseOrigin} items={items} courses={await catalog()} />
      {items && (
        <Report
          team={session.session.activeOrganizationId!}
          batches={items}
          query={await searchParams}
        />
      )}
      <Roster />
      {app.success && !items && (
        <p role="alert">{t("courses.unavailableRequest")}</p>
      )}
      {items && <Joins manager query={await searchParams} />}
      <Joins query={await searchParams} />
      {items && <TeamBilling query={await searchParams} />}
    </>
  );
}
