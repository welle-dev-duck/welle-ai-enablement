import type { OfferDocumentView } from "./workspace.types";

type PricedQuantity = Pick<
  OfferDocumentView["lines"][number],
  "quantity" | "unitPrice"
>;

export function hasMissingPositionDetails(
  position: PricedQuantity & { description: string; unit: string },
  showPrices = true,
) {
  return (
    !position.description.trim() ||
    !position.unit.trim() ||
    position.quantity === null ||
    (showPrices && position.unitPrice === null)
  );
}

function decimal(value: number) {
  const [coefficient, exponent = "0"] = String(value).toLowerCase().split("e");
  const [whole, fraction = ""] = coefficient.split(".");
  const power = Number(exponent) - fraction.length;
  const numerator = BigInt(whole + fraction);
  return power >= 0
    ? [numerator * BigInt(10) ** BigInt(power), BigInt(1)]
    : [numerator, BigInt(10) ** BigInt(-power)];
}
function cents(line: PricedQuantity) {
  if (line.quantity === null || line.unitPrice === null) return null;
  const [quantity, quantityScale] = decimal(line.quantity);
  const [price, priceScale] = decimal(line.unitPrice);
  const scale = quantityScale * priceScale;
  return (quantity * price * BigInt(200) + scale) / (scale * BigInt(2));
}
export function positionNet(line: PricedQuantity) {
  const value = cents(line);
  return value === null ? null : Number(value) / 100;
}
export function quoteTotals(lines: (PricedQuantity & { vatRate: number })[]) {
  let net = BigInt(0),
    tax = BigInt(0);
  for (const line of lines) {
    const value = cents(line);
    if (value === null) continue;
    net += value;
    tax +=
      (value * BigInt(Math.round(line.vatRate * 100)) + BigInt(5000)) /
      BigInt(10000);
  }
  return {
    net: Number(net) / 100,
    tax: Number(tax) / 100,
    gross: Number(net + tax) / 100,
  };
}
