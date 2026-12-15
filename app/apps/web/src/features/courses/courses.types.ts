import type { ApiSchema } from "@/lib/api.types";
export type Course = ApiSchema<"CourseSummaryDto">;
export type SimulationResult = ApiSchema<"OrderDto">["status"];
export type Batch = ApiSchema<"BatchDto">;
export const forints = (amount: number) =>
  new Intl.NumberFormat("hu-HU").format(amount) + " Ft";
