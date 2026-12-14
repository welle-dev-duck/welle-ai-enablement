import type { QuotePositionEdit } from '../types/quote-edit.types.js';
import type { QuoteLine } from '../types/quote.types.js';
export function mergeQuoteLines(
  existing: ReadonlyMap<string, QuoteLine>,
  input: QuotePositionEdit[],
): QuoteLine[] {
  return input.map((line) => {
    const stored = existing.get(line.id)!;
    return {
      id: stored.id,
      description: line.description,
      specification: line.specification,
      quantity: line.quantity,
      unit: line.unit,
      unitPrice: line.unitPrice,
      vatRate: line.vatRate,
      confirmed: line.confirmed,
      internalNotes: line.internalNotes,
      ...(stored.basisPosition ? { basisPosition: stored.basisPosition } : {}),
      ...(stored.previousQuantity !== undefined
        ? { previousQuantity: stored.previousQuantity }
        : {}),
      ...(stored.previousUnitPrice !== undefined
        ? { previousUnitPrice: stored.previousUnitPrice }
        : {}),
    };
  });
}
