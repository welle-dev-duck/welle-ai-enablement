import type { QuoteInput, WorkspaceQuote } from "../workspace.types";

export interface QuoteAutosaveOptions {
  persisted?: boolean;
  create?: (input: QuoteInput) => Promise<WorkspaceQuote>;
}
