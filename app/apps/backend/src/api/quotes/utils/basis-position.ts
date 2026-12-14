import type {
  CommercialLine,
  QuoteBasisPosition,
  QuoteLine,
} from '../types/quote.types.js';

function serviceTerms(description: string): string[] {
  const words = description
    .normalize('NFKD')
    .toLowerCase()
    .replace(/\p{M}/gu, '')
    .replaceAll('ß', 'ss')
    .match(/\p{L}{4,}/gu);
  return [
    ...new Set(
      words
        ?.filter(
          (word) =>
            !/^(?:eine[rmns]?|oder|uber|with|from|including|inklusive)$/.test(
              word,
            ),
        )
        .map((word) => word.replace(/(?<=\p{L}{5})s$/u, '')),
    ),
  ].slice(0, 12);
}

function coversTerm(term: string, words: string[]): boolean {
  if (words.some((word) => word.includes(term))) return true;
  let remainder = term;
  let parts = 0;
  for (const word of words) {
    if (!remainder.includes(word)) continue;
    remainder = remainder.replace(word, ' ');
    parts++;
  }
  // A German compound can be written as separate words in the newer position.
  return parts > 1 && remainder.replaceAll(' ', '').length <= 2;
}

export function findBasisComparison(
  lines: QuoteLine[],
  description: string,
): QuoteLine | undefined {
  const current = serviceTerms(description);
  if (!current.length) return;
  const candidates = lines.map((line) => ({
    line,
    words: serviceTerms(line.description),
  }));
  const exact = candidates.filter(
    ({ words }) => words.join(' ') === current.join(' '),
  );
  if (exact.length) return exact.length === 1 ? exact[0].line : undefined;
  const matches = candidates.filter(
    ({ words }) =>
      words.length &&
      (words.every((word) => coversTerm(word, current)) ||
        current.every((word) => coversTerm(word, words))),
  );
  return matches.length === 1 ? matches[0].line : undefined;
}

export function snapshotBasisPosition(
  basisTitle: string,
  line: CommercialLine,
): QuoteBasisPosition {
  return {
    basisTitle,
    description: line.description,
    specification: line.specification,
    quantity: line.quantity,
    unit: line.unit,
    unitPrice: line.unitPrice,
    vatRate: line.vatRate,
  };
}
