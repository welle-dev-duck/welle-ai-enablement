import {
  QuoteEditRejection,
  type EditableQuote,
  type QuoteEditDecision,
  type QuoteEditPatch,
} from '../types/quote-edit.types.js';
import { QuoteStatus } from '../types/quote.types.js';
import { mergeQuoteLines } from './merge-quote-lines.js';
import { calculateQuoteTotals } from './quote-totals.js';

export function decideQuoteEdit(
  current: EditableQuote,
  patch: QuoteEditPatch,
): QuoteEditDecision {
  const lines = patch.lines ?? current.lines;
  const storedLines = new Map(current.lines.map((line) => [line.id, line]));
  if (
    new Set(lines.map((line) => line.id)).size !== lines.length ||
    lines.some((line) => !storedLines.has(line.id))
  ) {
    return { ok: false, reason: QuoteEditRejection.POSITION_IDS };
  }
  const totals = calculateQuoteTotals(lines);
  if (!totals) return { ok: false, reason: QuoteEditRejection.TOTAL_PRECISION };
  const reviewed = patch.reviewed ?? totals.complete;
  if (reviewed && !totals.complete) {
    return { ok: false, reason: QuoteEditRejection.INCOMPLETE_REVIEW };
  }

  return {
    ok: true,
    changes: {
      title: patch.title ?? current.title,
      recipient:
        patch.recipient === undefined ? current.recipient : patch.recipient,
      description: patch.description ?? current.description,
      site: (patch.site ?? current.site).trim(),
      notes: patch.notes ?? current.notes,
      language: patch.language ?? current.language,
      lines: mergeQuoteLines(storedLines, lines),
      reviewed,
      status: current.projectId
        ? QuoteStatus.PREPARED
        : reviewed
          ? QuoteStatus.REVIEWED
          : QuoteStatus.DRAFT,
    },
  };
}
