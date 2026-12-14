import { randomUUIDv7 } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { DocumentLanguage } from '../../../common/types/document-language.types.js';
import {
  QuoteEditRejection,
  type EditableQuote,
} from '../types/quote-edit.types.js';
import { QuoteStatus } from '../types/quote.types.js';
import { decideQuoteEdit } from './edit-quote.js';

const line = {
  id: randomUUIDv7(),
  description: 'Install flooring',
  specification: '',
  quantity: 2,
  unit: 'm²',
  unitPrice: 75,
  vatRate: 19,
  confirmed: true,
  internalNotes: '',
  previousQuantity: 3,
};
const quote: EditableQuote = {
  projectId: null,
  title: 'Flooring',
  description: '',
  site: 'Linz',
  notes: '',
  language: DocumentLanguage.GERMAN,
  lines: [line],
  recipient: {
    name: 'Site office',
    email: '',
    address: '',
    phone: '',
    vatId: '',
  },
};

describe('Edit Quote decision', () => {
  it('recomputes review on a partial edit and preserves the snapshot and position provenance', () => {
    expect(decideQuoteEdit(quote, { title: 'Office flooring' })).toMatchObject({
      ok: true,
      changes: {
        title: 'Office flooring',
        reviewed: true,
        status: QuoteStatus.REVIEWED,
        recipient: quote.recipient,
        lines: [
          {
            id: line.id,
            previousQuantity: 3,
          },
        ],
      },
    });
  });

  it('clears a supplied null snapshot and leaves unknown prices on a prepared quote', () => {
    expect(
      decideQuoteEdit(
        { ...quote, projectId: randomUUIDv7() },
        {
          recipient: null,
          lines: [{ ...line, unitPrice: null }],
        },
      ),
    ).toMatchObject({
      ok: true,
      changes: {
        recipient: null,
        lines: [{ unitPrice: null }],
        reviewed: false,
        status: QuoteStatus.PREPARED,
      },
    });
  });

  it('rejects duplicate positions, and incomplete review', () => {
    expect(decideQuoteEdit(quote, { lines: [line, line] })).toEqual({
      ok: false,
      reason: QuoteEditRejection.POSITION_IDS,
    });
    expect(decideQuoteEdit(quote, { lines: [], reviewed: true })).toEqual({
      ok: false,
      reason: QuoteEditRejection.INCOMPLETE_REVIEW,
    });
  });

  it('rejects a total beyond supported precision', () => {
    expect(
      decideQuoteEdit(quote, {
        lines: [{ ...line, quantity: 10_000_000, unitPrice: 10_000_000 }],
      }),
    ).toEqual({
      ok: false,
      reason: QuoteEditRejection.TOTAL_PRECISION,
    });
  });
});
