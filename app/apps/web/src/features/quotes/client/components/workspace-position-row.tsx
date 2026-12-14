"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { hasMissingPositionDetails, positionNet } from "../quote-totals";
import type {
  WorkspaceBasisComparison,
  WorkspaceQuote,
} from "../workspace.types";

export function WorkspacePositionRow({
  position,
  onEdit,
  disabled,
  emptyLabel,
  basis,
  hasBasis = false,
}: {
  position: Pick<
    WorkspaceQuote["lines"][number],
    "description" | "specification" | "quantity" | "unit" | "unitPrice"
  > &
    Partial<Pick<WorkspaceQuote["lines"][number], "vatRate">>;
  onEdit: () => void;
  disabled?: boolean;
  emptyLabel: string;
  basis?: WorkspaceBasisComparison;
  hasBasis?: boolean;
}) {
  const t = useTranslations("quotes");
  const locale = useLocale();
  const formatLocale = locale;
  const currency = new Intl.NumberFormat(formatLocale, {
    style: "currency",
    currency: "EUR",
  });
  const money = (value: number | null) =>
    value === null ? "—" : currency.format(value);
  const number = new Intl.NumberFormat(formatLocale, {
    maximumFractionDigits: 6,
  });
  const quantity = (value: number | null, unit?: string) =>
    [value === null ? "—" : number.format(value), unit]
      .filter(Boolean)
      .join(" ");
  const incomplete = hasMissingPositionDetails(position);
  return (
    <div
      className="workspace-position-row rounded-md border border-transparent px-3 py-2 data-[incomplete=true]:border-destructive"
      data-incomplete={incomplete}
      aria-invalid={incomplete}
    >
      <Button
        className="h-auto justify-start whitespace-normal px-0 text-left"
        variant="ghost"
        aria-label={position.description || emptyLabel}
        onClick={onEdit}
        disabled={disabled}
      >
        <span>
          <strong className="block">
            {position.description || emptyLabel}
          </strong>
          <span className="mt-1 block text-xs font-normal text-muted-foreground">
            {position.specification || t("specificationOpen")}
          </span>
          {position.vatRate !== undefined && (
            <span className="mt-2 block text-xs font-normal">
              {number.format(position.vatRate)} % {t("vat")}
            </span>
          )}
          {hasBasis && !basis && (
            <span className="mt-1 block text-xs font-normal text-muted-foreground">
              {t("noBasisPosition")}
            </span>
          )}
        </span>
      </Button>
      <p
        className="workspace-position-value"
        data-missing={position.quantity === null}
      >
        <span>
          {position.quantity === null
            ? t("quantityOpen")
            : `${position.quantity} ${position.unit}`}
        </span>
      </p>
      <p
        className="workspace-position-value"
        data-missing={position.unitPrice === null}
      >
        {position.unitPrice === null
          ? t("priceOpen")
          : money(position.unitPrice)}
      </p>
      <p className="workspace-position-value">{money(positionNet(position))}</p>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onEdit}
        disabled={disabled}
        aria-label={t("editPosition")}
        title={position.description || emptyLabel}
        data-position-edit=""
      >
        <Pencil aria-hidden="true" />
      </Button>
      {basis && (
        <div
          role="group"
          aria-label={t("basisPrevious")}
          className="workspace-position-previous col-span-full grid grid-cols-subgrid items-center gap-y-2 rounded-sm bg-status-review-background py-2.5 text-status-review"
        >
          <div className="workspace-position-previous-service space-y-1 wrap-anywhere pl-2.5 text-xs">
            <p className="font-semibold">{t("basisPrevious")}</p>
            {basis.description !== undefined && (
              <p className="font-medium">{basis.description || "—"}</p>
            )}
            {basis.specification !== undefined && (
              <p>{basis.specification || "—"}</p>
            )}
            {basis.vatRate !== undefined && (
              <p>
                {number.format(basis.vatRate)} % {t("vat")}
              </p>
            )}
          </div>
          <p className="workspace-position-value">
            {quantity(basis.quantity, basis.unit)}
          </p>
          <p className="workspace-position-value">{money(basis.unitPrice)}</p>
          <p className="workspace-position-value">
            {money(positionNet(basis))}
          </p>
        </div>
      )}
    </div>
  );
}
