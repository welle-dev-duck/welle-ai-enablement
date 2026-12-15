import type { ApiSchema } from "@/lib/api.types";
export type Course = ApiSchema<"CourseSummaryDto">;
export type Batch = ApiSchema<"BatchDto">;
export const art = {
  "llm-fundamentals": {
    file: "bird",
    label: "Alapozó",
    duration: "90–120 perc",
    prerequisite: "Előismeret nélkül is elkezdheted.",
  },
  "ai-engineering-crash-course": {
    file: "plane",
    label: "Engineering",
    duration: "6 fejezet",
    prerequisite:
      "A feladatokhoz alapvető programozási ismeretekre lesz szükséged.",
  },
} as const;
export const forints = (amount: number) =>
  new Intl.NumberFormat("hu-HU").format(amount) + " Ft";
