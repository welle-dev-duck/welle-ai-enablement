import type { CommercialLine, QuoteTotalsLine } from '../types/quote.types.js';

function decimal(value: number) {
  const [coefficient, exponent = '0'] = String(value).toLowerCase().split('e');
  const [whole, fraction = ''] = coefficient.split('.');
  const power = Number(exponent) - fraction.length;
  const numerator = BigInt(whole + fraction);
  return power >= 0
    ? [numerator * 10n ** BigInt(power), 1n]
    : [numerator, 10n ** BigInt(-power)];
}

export function positionNet(line: CommercialLine) {
  if (line.quantity === null || line.unitPrice === null) return null;
  const [quantity, quantityScale] = decimal(line.quantity);
  const [price, priceScale] = decimal(line.unitPrice);
  const scale = quantityScale * priceScale;
  return Number((quantity * price * 200n + scale) / (scale * 2n)) / 100;
}

export function calculateQuoteTotals(lines: QuoteTotalsLine[]) {
  let net = 0n,
    tax = 0n;
  let complete = lines.length > 0;
  for (const line of lines) {
    complete =
      complete &&
      Boolean(line.description.trim() && line.unit.trim()) &&
      line.quantity !== null &&
      line.unitPrice !== null;
    if (line.quantity === null || line.unitPrice === null) continue;
    const [quantity, quantityScale] = decimal(line.quantity);
    const [price, priceScale] = decimal(line.unitPrice);
    const scale = quantityScale * priceScale;
    const cents = (quantity * price * 200n + scale) / (scale * 2n);
    net += cents;
    tax += (cents * BigInt(Math.round(line.vatRate * 100)) + 5000n) / 10000n;
  }
  if (net + tax > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  return {
    net: Number(net) / 100,
    tax: Number(tax) / 100,
    gross: Number(net + tax) / 100,
    complete,
  };
}
