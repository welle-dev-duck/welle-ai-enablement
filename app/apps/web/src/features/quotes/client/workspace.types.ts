import type { components } from "@/generated/api.interface";
import type { z } from "zod";
import type {
  QuoteResponseDtoSchema,
  SaveQuoteDtoSchema,
  BulkEntryDtoSchema,
} from "@/generated/api.schemas";
export type WorkspaceQuote = z.infer<typeof QuoteResponseDtoSchema>;
type WorkspaceBasisPosition = NonNullable<
  WorkspaceQuote["basisPositions"]
>[number];
export type WorkspaceBasisComparison = Pick<
  WorkspaceBasisPosition,
  "quantity" | "unitPrice"
> &
  Partial<Omit<WorkspaceBasisPosition, "lineId" | "quantity" | "unitPrice">>;
export type QuoteInput = z.infer<typeof SaveQuoteDtoSchema>;
export type QuoteAutosaveInitial = QuoteInput &
  Pick<WorkspaceQuote, "id" | "organizationId"> &
  Partial<Pick<WorkspaceQuote, "project">>;
export type WorkspaceSelectionEntry = z.infer<typeof BulkEntryDtoSchema>;
export const WorkspaceResource = {
  PROJECTS: "projects",
  CUSTOMERS: "customers",
  QUOTES: "quotes",
} as const;
export type WorkspaceResource =
  (typeof WorkspaceResource)[keyof typeof WorkspaceResource];
export const OfferAction = { MOVE: "move", DUPLICATE: "duplicate" } as const;
export type OfferAction = (typeof OfferAction)[keyof typeof OfferAction];
export const recipientFields = [
  "name",
  "email",
  "address",
  "phone",
  "vatId",
] as const;
export type OfferDocumentView = Pick<
  WorkspaceQuote,
  "title" | "site" | "language"
> & {
  recipient: WorkspaceQuote["recipient"];
  lines: Array<
    Pick<
      WorkspaceQuote["lines"][number],
      | "description"
      | "specification"
      | "quantity"
      | "unit"
      | "unitPrice"
      | "vatRate"
    >
  >;
  business: {
    name: string;
    address: string;
    postalCode: string;
    city: string;
    country: string;
    email: string;
    phone: string;
  };
  terms: string;
  footer: string;
  logoUrl?: string | null;
  issuedAt?: string;
  validUntil?: string | null;
  reference?: string;
  branding?: Pick<
    components["schemas"]["DocumentBrandingResponseDto"],
    "layout" | "primaryColor" | "accentColor" | "textColor" | "companyDetails"
  >;
};
export const SaveState = {
  SAVED: "saved",
  UNSAVED: "unsaved",
  SAVING: "saving",
  FAILED: "failed",
  CONFLICT: "conflict",
} as const;
export type SaveState = (typeof SaveState)[keyof typeof SaveState];
export type WorkspaceCustomer = components["schemas"]["CustomerResponseDto"];
export type WorkspaceProject = components["schemas"]["ProjectResponseDto"];
export type OfferAssociationDraft = {
  project: { name: string; site: string };
  customer: NonNullable<WorkspaceQuote["recipient"]> & {
    type: WorkspaceCustomer["type"] | "";
  };
};
export const QuoteStages = [
  "draft",
  "reviewed",
  "prepared",
  "published",
] as const;
export const workspaceProgressSteps = ["calculationStep", "offerStep"] as const;
export const DecisionOutcomes = {
  ACCEPT: "accept",
  DECLINE: "decline",
} as const;
export type DecisionOutcome =
  (typeof DecisionOutcomes)[keyof typeof DecisionOutcomes];
export const WorkspacePage = {
  CREATE_QUOTE: "quotes/new",
  OFFERS: "quotes",
  PROJECTS: "projects",
  CUSTOMERS: "customers",
  BUSINESS: "business",
  BRANDING: "branding",
  TEAM: "team",
} as const;
export type WorkspacePage = (typeof WorkspacePage)[keyof typeof WorkspacePage];
