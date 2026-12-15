import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/server/get-session";
import {
  coursePath,
  adminOrigin,
  courseOrigin,
  signInUrl,
} from "@/lib/course-hosts";
import { Transfer } from "./transfer";
export default async function ReturnToCourse({
  searchParams,
}: {
  searchParams: Promise<{ to?: string; joined?: string }>;
}) {
  const params = await searchParams;
  const to = coursePath(params.to);
  if (!(await getSession())) redirect(signInUrl(to));
  return (
    <Transfer
      joined={to === "/team" && params.joined === "1"}
      to={to}
      target={(to === "/admin" ? adminOrigin : courseOrigin) + "/session"}
    />
  );
}
