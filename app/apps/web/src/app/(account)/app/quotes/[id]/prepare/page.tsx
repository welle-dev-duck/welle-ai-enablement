import { notFound } from "next/navigation";
import { z } from "zod";
import { WorkspacePreparationPage } from "@/features/quotes/client/components/workspace-preparation";
export default async function PreparationPage({
  params,
}: {
  params: Promise<{ id: string }> ;
}) {
  const { id } = await params;
  if (!z.uuidv7().safeParse(id).success) notFound();
  return <WorkspacePreparationPage id={id!} />;
}
