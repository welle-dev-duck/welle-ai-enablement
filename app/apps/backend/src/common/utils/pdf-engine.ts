import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import type * as PdfMake from 'pdfmake';
import type { TFontDictionary } from 'pdfmake/interfaces.js';

// pdfmake shares font registration and file policies across its consumers.
let shared: typeof PdfMake | undefined;
export function pdfEngine() {
  if (shared) return shared;
  const engine = createRequire(import.meta.url)('pdfmake') as typeof PdfMake;
  const font = (name: string) =>
    fileURLToPath(
      new URL(`../../api/quotes/assets/fonts/${name}.ttf`, import.meta.url),
    );
  const fonts: TFontDictionary = {
    WorkshopBody: {
      normal: font('WorkshopBody-Regular'),
      bold: font('WorkshopBody-Bold'),
      italics: font('WorkshopBody-Regular'),
      bolditalics: font('WorkshopBody-Bold'),
    },
    WorkshopHeading: {
      normal: font('WorkshopHeading-Regular'),
      bold: font('WorkshopHeading-Bold'),
      italics: font('WorkshopHeading-Regular'),
      bolditalics: font('WorkshopHeading-Bold'),
    },
  };
  const paths = new Set(
    Object.values(fonts).flatMap((family) => Object.values(family)),
  );
  engine.addFonts(fonts);
  engine.setUrlAccessPolicy(() => false);
  engine.setLocalAccessPolicy((path) => paths.has(path));
  shared = engine;
  return engine;
}
