import type { QuoteLineDto } from '../dtos/quote.request.dto.js';
import type { QuoteLine } from '../types/quote.types.js';
export function lineResponse(line: QuoteLine): QuoteLineDto {
  return {
    id: line.id,
    description: line.description,
    specification: line.specification,
    quantity: line.quantity,
    unit: line.unit,
    unitPrice: line.unitPrice,
    vatRate: line.vatRate,
    confirmed: line.confirmed,
    internalNotes: line.internalNotes,
    ...(line.previousQuantity !== undefined
      ? { previousQuantity: line.previousQuantity }
      : {}),
    ...(line.previousUnitPrice !== undefined
      ? { previousUnitPrice: line.previousUnitPrice }
      : {}),
  };
}
