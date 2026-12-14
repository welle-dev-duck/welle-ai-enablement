import { ServiceUnavailableError } from '../../../common/errors/service.error.js';
import { Injectable } from '@nestjs/common';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import type * as PdfMake from 'pdfmake';
import type { Content, TFontDictionary } from 'pdfmake/interfaces.js';
import sharp from 'sharp';
import { offerPdfDefinition } from '../utils/offer-pdf-definition.js';
import {
  OfferPdfLimits,
  type OfferPresentation,
} from '../types/presentation.types.js';

@Injectable()
export class OfferPdfService {
  private readonly engine: typeof PdfMake;
  private active = 0;

  constructor() {
    this.engine = createRequire(import.meta.url)('pdfmake') as typeof PdfMake;
    const font = (name: string) =>
      fileURLToPath(new URL(`../assets/fonts/${name}.ttf`, import.meta.url));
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
    this.engine.addFonts(fonts);
    this.engine.setUrlAccessPolicy(() => false);
    this.engine.setLocalAccessPolicy((path) => paths.has(path));
  }

  async render(document: OfferPresentation): Promise<Uint8Array> {
    if (this.active >= OfferPdfLimits.CONCURRENT)
      throw new ServiceUnavailableError(
        'Document rendering is busy. Retry explicitly.',
      );
    this.active++;
    try {
      let logo: Content | undefined;
      if (document.logoDataUrl) {
        const png = await sharp(
          Buffer.from(document.logoDataUrl.split(',')[1], 'base64'),
          { limitInputPixels: OfferPdfLimits.LOGO_PIXELS },
        )
          .resize({
            width: 800,
            height: 400,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .png()
          .toBuffer();
        logo = {
          image: `data:image/png;base64,${png.toString('base64')}`,
          fit: [120, 50],
        };
      }
      const definition = offerPdfDefinition(document, logo);
      return await this.engine.createPdf(definition).getBuffer();
    } finally {
      this.active--;
    }
  }
}
