"use client";

import { developmentExamples } from "@/starter/development-examples";
import { OrganizationBrandingForm } from "@/features/brandings/client/components/branding-form";
import { BrandingPreview } from "@/features/brandings/client/components/branding-preview";

export default function OrganizationBrandingPage() {
  return (
    <OrganizationBrandingForm
      preview={developmentExamples ? BrandingPreview : undefined}
    />
  );
}
