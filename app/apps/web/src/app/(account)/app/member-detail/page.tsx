import { notFound } from "next/navigation";
import { z } from "zod";
import { MemberDetail } from "@/features/organization/client/components/member-detail";
export default async function MemberDetailPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  if (!z.uuidv7().safeParse(id).success) notFound();
  return <MemberDetail id={id!} />;
}
