import { getT } from "@/i18n/server";
import { courseOrigin } from "@/lib/course-hosts";
import { TeamArea } from "@/features/courses/actions";
import { catalog, courseRead, requireLearner } from "@/features/courses/server";
import { BatchDtoSchema } from "@/generated/api.schemas";
export default async function Team() {
  const t = await getT();

  const session = await requireLearner("/team");
  const items = session.session.activeOrganizationId
    ? await courseRead("/batches", BatchDtoSchema.array())
    : null;
  return (
    <>
      <h1>{t("courses.myTeam")}</h1>
      <TeamArea origin={courseOrigin} items={items} courses={await catalog()} />
    </>
  );
}
