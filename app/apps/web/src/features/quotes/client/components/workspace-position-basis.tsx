"use client";

import { useLocale, useTranslations } from "next-intl";
import { positionNet, quoteTotals } from "../quote-totals";
import type { WorkspaceBasisComparison } from "../workspace.types";

export function WorkspacePositionBasis({
  basis,
}: {
  basis: WorkspaceBasisComparison;
}) {
  const t = useTranslations("quotes");
  const locale = useLocale();
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 });
  const currency = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
  });
  const money = (value: number | null) =>
    value === null ? "—" : currency.format(value);
  const net = positionNet(basis);
  const gross =
    basis.vatRate === undefined || net === null
      ? null
      : quoteTotals([{ ...basis, vatRate: basis.vatRate }]).gross;
  const details = [
    {
      label: t("quantity"),
      value: basis.quantity === null ? "—" : number.format(basis.quantity),
    },
    { label: t("unit"), value: basis.unit || "—" },
    { label: t("unitPrice"), value: money(basis.unitPrice) },
    {
      label: t("vat"),
      value:
        basis.vatRate === undefined ? "—" : `${number.format(basis.vatRate)} %`,
    },
    { label: t("net"), value: money(net) },
    { label: t("gross"), value: money(gross) },
  ];

  return (
    <section
      aria-label={t("basisPosition")}
      className="space-y-3 rounded-lg border bg-muted/35 p-4 text-sm wrap-anywhere"
    >
      <div>
        <h3 className="font-heading font-semibold">{t("basisPosition")}</h3>
        {basis.basisTitle && (
          <p className="text-xs text-muted-foreground">{basis.basisTitle}</p>
        )}
      </div>
      {(basis.description || basis.specification) && (
        <div>
          {basis.description && (
            <p className="font-medium">{basis.description}</p>
          )}
          {basis.specification && (
            <p className="whitespace-pre-line text-muted-foreground">
              {basis.specification}
            </p>
          )}
        </div>
      )}
      <dl className="grid grid-cols-2 gap-3 text-xs tabular-nums sm:grid-cols-3">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
