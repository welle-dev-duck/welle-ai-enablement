import Image from "next/image";
import type { CSSProperties } from "react";
import { quoteTotals, positionNet } from "../quote-totals";
import type { OfferDocumentView } from "../workspace.types";
import "./offer-document.css";

export function OfferDocument({ document }: { document: OfferDocumentView }) {
  const en = document.language === "en";
  const locale = en ? "en-GB" : "de-DE";
  const money = (value: number | null) =>
    value === null
      ? "—"
      : new Intl.NumberFormat(locale, {
          style: "currency",
          currency: "EUR",
        }).format(value);
  const totals = quoteTotals(document.lines);
  const colors = {
    color: document.branding?.textColor,
    "--offer-primary": document.branding?.primaryColor,
    "--offer-accent": document.branding?.accentColor,
  } as CSSProperties;
  return (
    <article
      lang={document.language}
      className="offer-document border border-stone-200 bg-white p-5 text-[#202c28] [overflow-wrap:anywhere] md:p-8"
      data-layout={document.branding?.layout}
      style={colors}
    >
      <header className="flex flex-wrap justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {document.logoUrl && (
            <Image
              src={document.logoUrl}
              alt={document.business.name}
              width={120}
              height={60}
              unoptimized
              className="max-h-16 w-auto max-w-32 object-contain"
            />
          )}
          <strong
            className="font-heading text-xl"
            style={{ color: document.branding?.primaryColor }}
          >
            {document.business.name}
          </strong>
        </div>
        <span className="text-xs text-current opacity-70">
          {en ? "Quotation" : "Angebot"}
          {document.issuedAt && (
            <span className="mt-1 block">
              {new Intl.DateTimeFormat(locale, { timeZone: "UTC" }).format(
                new Date(document.issuedAt),
              )}
            </span>
          )}
        </span>
      </header>
      <address className="mt-5 whitespace-pre-line text-xs not-italic leading-relaxed text-current opacity-70">
        {document.business.address}
        <br />
        {document.business.postalCode} {document.business.city} ·{" "}
        {document.business.country}
        <br />
        {document.business.email} · {document.business.phone}
        {document.branding?.companyDetails && (
          <>
            <br />
            {document.branding.companyDetails}
          </>
        )}
      </address>
      <address className="mt-7 whitespace-pre-line text-sm not-italic">
        <strong>
          {document.recipient?.name ||
            (en ? "Recipient not selected" : "Empfänger noch nicht ausgewählt")}
        </strong>
        <br />
        {document.recipient?.address}
        <br />
        {document.recipient?.email}
      </address>
      <h2
        className="offer-document__title mt-7 font-heading text-2xl font-semibold [overflow-wrap:anywhere]"
        style={{ color: document.branding?.primaryColor }}
      >
        {document.title || (en ? "Quotation" : "Angebot")}
      </h2>
      {document.site && (
        <p className="mt-2 text-xs text-current opacity-70">
          {en ? "Site" : "Baustelle"}: {document.site}
        </p>
      )}
      {document.validUntil && (
        <p className="mt-2 text-xs">
          {en ? "Valid until" : "Gültig bis"}:{" "}
          {new Intl.DateTimeFormat(locale, { timeZone: "UTC" }).format(
            new Date(document.validUntil),
          )}
        </p>
      )}
      <div className="mt-7 overflow-x-auto">
        <table className="w-full min-w-96 text-left text-xs">
          <thead
            style={{
              color: document.branding?.primaryColor,
              backgroundColor: document.branding?.accentColor,
            }}
          >
            <tr className="border-b">
              <th className="py-3 font-normal">
                {en ? "Service" : "Leistung"}
              </th>
              <th className="py-3 text-right font-normal">
                {en ? "Quantity" : "Menge"}
              </th>
              <th className="py-3 text-right font-normal">
                {en ? "Unit price" : "Einzelpreis"}
              </th>
              <th className="py-3 text-right font-normal">
                {en ? "Net total" : "Gesamt netto"}
              </th>
            </tr>
          </thead>
          <tbody>
            {document.lines.map((line, index) => (
              <tr key={index} className="border-b align-top">
                <td className="py-4 pr-4">
                  {document.branding?.layout === "blueprint" && (
                    <span className="mr-2 font-mono text-current opacity-65">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  )}
                  <strong>{line.description || "—"}</strong>
                  <p className="mt-1 whitespace-pre-line text-current opacity-70">
                    {line.specification}
                  </p>
                  <p className="mt-2 text-current opacity-70">
                    {line.vatRate}% {en ? "VAT" : "USt."}
                  </p>
                </td>
                <td className="py-4 text-right">
                  {line.quantity === null
                    ? "—"
                    : new Intl.NumberFormat(locale).format(line.quantity)}{" "}
                  {line.unit}
                </td>
                <td className="py-4 pl-3 text-right">
                  {money(line.unitPrice)}
                </td>
                <td className="py-4 pl-3 text-right">
                  {money(positionNet(line))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl
        className="mt-0 space-y-3 border-t-2 pt-5 text-sm tabular-nums"
        style={{ borderColor: document.branding?.primaryColor }}
      >
        <div className="flex justify-between gap-4">
          <dt>{en ? "Net total" : "Summe netto"}</dt>
          <dd>{money(totals.net)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>{en ? "VAT" : "Umsatzsteuer"}</dt>
          <dd>{money(totals.tax)}</dd>
        </div>
        <div
          className="flex justify-between gap-4 p-3 font-semibold"
          style={{ backgroundColor: document.branding?.accentColor }}
        >
          <dt>{en ? "Gross total" : "Gesamt brutto"}</dt>
          <dd>{money(totals.gross)}</dd>
        </div>
      </dl>
      <p className="mt-8 whitespace-pre-line text-xs leading-relaxed">
        {document.terms}
      </p>
      <footer className="mt-6 whitespace-pre-line border-t pt-4 text-xs text-current opacity-70">
        {document.footer}
      </footer>
    </article>
  );
}
