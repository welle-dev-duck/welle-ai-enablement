export const modes = ["reading", "slides", "notes"] as const;
export type ReadingMode = (typeof modes)[number];
