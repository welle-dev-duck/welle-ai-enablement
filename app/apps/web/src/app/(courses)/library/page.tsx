import { z } from "zod";
import { Certificates } from "@/features/courses/server/components/certificates";
import { Shelf } from "@/features/courses/shelf";
import { requireLearner } from "@/features/courses/server";
export const metadata = { title: "Tanulmányaim" };
export default async function Library({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const key = query.completion ? "completion" : "certificate";
  const id = z.uuidv7().safeParse(query[key]);
  await requireLearner(
    id.success ? "/library?" + key + "=" + id.data : "/library",
  );
  return (
    <>
      <Shelf ownedOnly />
      <Certificates query={query} />
    </>
  );
}
