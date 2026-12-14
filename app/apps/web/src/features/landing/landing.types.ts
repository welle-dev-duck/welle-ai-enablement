import type content from "../../../messages/landing/hu.json";
export const departments = [
  "engineering",
  "management",
  "executive",
  "automatizalas",
] as const;
export type Department = (typeof departments)[number];
export type PageSlug = Department | "index";
export type Catalogue = typeof content;
export type DepartmentPage = Catalogue[Department];
export type Slide = Pick<
  Catalogue["index"],
  "heading" | "description" | "image" | "alt"
> & { slug: PageSlug; label: string };
export type WorkshopCase = Catalogue["management"]["cases"][number];
export type Phase = { title: string; optional: boolean; skills: string[] };
export type CalculatorData = DepartmentPage["roi"];
