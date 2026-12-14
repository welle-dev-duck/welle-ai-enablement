"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { WorkspaceQuote } from "../workspace.types";
import { WorkspaceField } from "@/components/ui/workspace-form";

export function WorkspacePositionFields({
  position,
  priceDetails,
}: {
  position: Pick<
    WorkspaceQuote["lines"][number],
    "description" | "specification" | "quantity" | "unit" | "unitPrice"
  >;
  priceDetails?: ReactNode;
}) {
  const t = useTranslations("quotes");
  return (
    <>
      <WorkspaceField
        placeholder={t("placeholders.service")}
        name="description"
        highlightMissing
        label={t("service")}
        value={position.description}
        required
      />
      <WorkspaceField
        placeholder={t("placeholders.specification")}
        name="specification"
        label={t("specification")}
        value={position.specification}
      />
      <div className="grid grid-cols-2 gap-4">
        <WorkspaceField
          placeholder={t("placeholders.quantity")}
          name="quantity"
          highlightMissing
          label={t("quantity")}
          type="number"
          value={position.quantity}
        />
        <WorkspaceField
          placeholder={t("placeholders.unit")}
          name="unit"
          highlightMissing
          label={t("unit")}
          value={position.unit}
        />
      </div>
      <div className={priceDetails ? "grid grid-cols-2 gap-4" : undefined}>
        <WorkspaceField
          placeholder={t("placeholders.unitPrice")}
          name="unitPrice"
          highlightMissing
          label={t("unitPrice")}
          type="number"
          value={position.unitPrice}
        />
        {priceDetails}
      </div>
    </>
  );
}
