import {
  BrandingResponseDtoSchema,
  SaveBrandingDtoSchema,
  UploadTargetResponseDtoSchema,
} from "@/generated/api.schemas";
import { apiJson } from "@/lib/api-client";
import { changedFields } from "@/lib/changed-fields";
import type { ApiSchema } from "@/lib/api.types";
import { z } from "zod";
import type {
  Branding,
  BrandingResponse,
  BrandingSettings,
  PendingBrandingLogo,
} from "../shared/branding.types";

const BrandingUploadTarget = UploadTargetResponseDtoSchema.extend({
  url: z.url({ protocol: /^https?$/ }),
});

function fromResponse(data: BrandingResponse): Branding {
  return {
    documentLayout: data.document_layout,
    defaultVatRate: data.default_vat_rate,
    documentLocale: data.document_locale,
    defaultTerms: data.default_terms,
    primaryColor: data.primary_color,
    accentColor: data.accent_color,
    textColor: data.text_color,
    companyDetails: data.company_details,
    footerText: data.footer_text,
    logoUrl: data.logo_url,
    logoUrlExpiresAt: data.logo_url_expires_at,
  };
}

export async function getBranding(signal?: AbortSignal) {
  return fromResponse(
    await apiJson("/api/brandings", BrandingResponseDtoSchema, {
      cache: "no-store",
      signal,
    }),
  );
}

export function brandingInput(
  settings: BrandingSettings,
  logoUploadIntentId?: string | null,
) {
  return {
    document_layout: settings.documentLayout,
    default_terms: settings.defaultTerms,
    primary_color: settings.primaryColor,
    accent_color: settings.accentColor,
    text_color: settings.textColor,
    company_details: settings.companyDetails,
    footer_text: settings.footerText,
    ...(logoUploadIntentId !== undefined
      ? { logo_upload_intent_id: logoUploadIntentId }
      : {}),
  };
}

export async function saveBranding(
  settings: BrandingSettings,
  logoUploadIntentId?: string | null,
  previous?: BrandingSettings,
) {
  const input = SaveBrandingDtoSchema.parse(
    brandingInput(settings, logoUploadIntentId),
  );
  const response = await apiJson(
    "/api/brandings",
    BrandingResponseDtoSchema,
    {
      method: "PATCH",
      body: JSON.stringify(
        previous ? changedFields(input, brandingInput(previous)) : input,
      ),
    },
    "Could not save your branding.",
  );
  return fromResponse(response);
}

export async function uploadBrandingLogo(
  file: File,
  signal?: AbortSignal,
): Promise<PendingBrandingLogo> {
  const contentType = file.type;
  if (
    contentType !== "image/png" &&
    contentType !== "image/jpeg" &&
    contentType !== "image/webp"
  )
    throw new Error("app.features.brandings.branding-api.choosePngJpegOr");
  if (!file.size || file.size > 2_000_000)
    throw new Error("app.features.brandings.branding-api.chooseNonEmptyLogo");
  const target = await apiJson(
    "/api/brandings/logo/upload-url",
    BrandingUploadTarget,
    {
      method: "POST",
      signal,
      body: JSON.stringify({
        content_type: contentType,
      } satisfies ApiSchema<"BrandingLogoUploadDto">),
    },
  );
  const response = await fetch(target.url, {
    method: target.method,
    headers: target.headers,
    body: file,
    signal,
  });
  if (!response.ok)
    throw new Error("app.features.brandings.branding-api.logoUploadFailedTry");
  return {
    uploadIntentId: target.upload_intent_id,
    previewUrl: URL.createObjectURL(file),
  };
}
