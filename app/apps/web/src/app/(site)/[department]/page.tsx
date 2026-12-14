import { notFound } from "next/navigation";
import { departments } from "@/features/landing/landing.types";
import { LandingPage, metadataFor } from "@/features/landing/page";

async function departmentFor({
  params,
}: {
  params: Promise<{ department: string }>;
}) {
  const { department } = await params;
  return departments.find((slug) => slug === department) ?? notFound();
}
export async function generateMetadata(props: {
  params: Promise<{ department: string }>;
}) {
  return metadataFor(await departmentFor(props));
}
export default async function Department(props: {
  params: Promise<{ department: string }>;
}) {
  return <LandingPage slug={await departmentFor(props)} />;
}
