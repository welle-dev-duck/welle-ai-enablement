import type { ApiSchema, CamelKeys } from "@/lib/api.types";
export const brandingDefaults = {
  documentLayout: "classic",
  primaryColor: "#254df1",
  accentColor: "#dce7ff",
  textColor: "#101522",
  companyDetails: "",
  footerText: "",
  documentLocale: "hu",
  defaultTerms: "",
  defaultVatRate: null,
} as const;

export const brandingTemplates = [
  {
    name: "app.features.brandings.branding.workshop",
    primaryColor: "#254df1",
    accentColor: "#dce7ff",
    textColor: "#101522",
  },
  {
    name: "app.features.brandings.branding.classic",
    primaryColor: "#252a28",
    accentColor: "#f1f0eb",
    textColor: "#242825",
  },
  {
    name: "app.features.brandings.branding.atlantic",
    primaryColor: "#315c71",
    accentColor: "#edf3f5",
    textColor: "#263b46",
  },
  {
    name: "app.features.brandings.branding.terracotta",
    primaryColor: "#a14e32",
    accentColor: "#f8eee5",
    textColor: "#46332b",
  },
  {
    name: "app.features.brandings.branding.forest",
    primaryColor: "#355c38",
    accentColor: "#ecf2e6",
    textColor: "#293c2b",
  },
  {
    name: "app.features.brandings.branding.slate",
    primaryColor: "#465363",
    accentColor: "#edf0f4",
    textColor: "#2d3542",
  },
  {
    name: "app.features.brandings.branding.plum",
    primaryColor: "#69506b",
    accentColor: "#f3edf4",
    textColor: "#3d2e42",
  },
  {
    name: "app.features.brandings.branding.burgundy",
    primaryColor: "#863e4e",
    accentColor: "#f9edf0",
    textColor: "#472d33",
  },
] as const;

export const brandingColorFields = [
  {
    key: "primaryColor",
    label: "app.features.brandings.branding.primary",
    description: "app.features.brandings.branding.headingsDividersTotalBorder",
  },
  {
    key: "accentColor",
    label: "app.features.brandings.branding.accent",
    description: "app.features.brandings.branding.tableHeadingsTotalBackground",
  },
  {
    key: "textColor",
    label: "app.features.brandings.branding.text",
    description:
      "app.features.brandings.branding.descriptionsQuantitiesDocumentText",
  },
] as const;

export type BrandingSettings = Omit<
  CamelKeys<ApiSchema<"BrandingResponseDto">>,
  "logoUrl" | "logoUrlExpiresAt"
>;
export type Branding = CamelKeys<ApiSchema<"BrandingResponseDto">>;
export type BrandingResponse = ApiSchema<"BrandingResponseDto">;
export type PendingBrandingLogo = {
  uploadIntentId: string;
  previewUrl: string;
};

export type BrandingPreviewResult = {
  request: string;
  url: string;
  error: string;
};

export type BrandingPreviewProps = {
  settings: BrandingSettings;
  logoUrl?: string | null;
  organizationId: string;
  logoUploadIntentId?: string | null;
};
