import { Shelf } from "@/features/courses/shelf";
import { requireLearner } from "@/features/courses/server";
export const metadata = { title: "Tanulmányaim" };
export default async function Library() {
  await requireLearner("/library");
  return <Shelf ownedOnly />;
}
