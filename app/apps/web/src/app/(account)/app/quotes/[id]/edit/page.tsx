import { notFound } from "next/navigation";
import { z } from "zod";
import { WorkspaceQuotePage } from "@/features/quotes/client/components/workspace-quote";
export default async function DraftPage({
  params,
}: {
  params: Promise<{ id: string }> ;
}) {
  const { id } = await params;
  if (!z.uuidv7().safeParse(id).success) notFound();
  return <WorkspaceQuotePage id={id!} />;
}
