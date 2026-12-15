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
  searchParams: Promise<{ to?: string }>;
}) {
  const to = coursePath((await searchParams).to);
  if (!(await getSession())) redirect(signInUrl(to));
  return (
    <Transfer
      to={to}
      target={(to === "/admin" ? adminOrigin : courseOrigin) + "/session"}
    />
  );
}
