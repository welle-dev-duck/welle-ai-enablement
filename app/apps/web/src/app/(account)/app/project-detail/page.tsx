import { notFound } from "next/navigation";
import { z } from "zod";
import { WorkspaceDirectory } from "@/features/quotes/client/components/workspace-directory";
export default async function ProjectDetailPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  if (!z.uuidv7().safeParse(id).success) notFound();
  return <WorkspaceDirectory kind="projects" id={id} />;
}
