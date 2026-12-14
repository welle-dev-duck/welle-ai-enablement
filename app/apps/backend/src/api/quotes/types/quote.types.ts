export const QuoteStatus = {
  DRAFT: 'draft',
  REVIEWED: 'reviewed',
  PREPARED: 'prepared',
  PUBLISHED: 'published',
} as const;
export type QuoteStatus = (typeof QuoteStatus)[keyof typeof QuoteStatus];
export type QuoteLine = {
  id: string;
  description: string;
  specification: string;
  quantity: number | null;
  unit: string;
  unitPrice: number | null;
  vatRate: number;
  confirmed: boolean;
  internalNotes: string;
  previousQuantity?: number | null;
  previousUnitPrice?: number | null;
  basisPosition?: QuoteBasisPosition;
};
export type Recipient = {
  name: string;
  email: string;
  address: string;
  phone: string;
  vatId: string;
};
export type CommercialLine = Pick<
  QuoteLine,
  | 'description'
  | 'specification'
  | 'quantity'
  | 'unit'
  | 'unitPrice'
  | 'vatRate'
>;
export type QuoteTotalsLine = CommercialLine & { confirmed?: boolean };
export type QuoteBasisPosition = CommercialLine & { basisTitle: string };

export const DefaultQuoteUnit = 'Stück';
