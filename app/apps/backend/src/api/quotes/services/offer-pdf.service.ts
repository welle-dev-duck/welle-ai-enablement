import { pdfEngine } from '../../../common/utils/pdf-engine.js';
import { ServiceUnavailableError } from '../../../common/errors/service.error.js';
import { Injectable } from '@nestjs/common';
import type { Content } from 'pdfmake/interfaces.js';
import sharp from 'sharp';
import { offerPdfDefinition } from '../utils/offer-pdf-definition.js';
import {
  OfferPdfLimits,
  type OfferPresentation,
} from '../types/presentation.types.js';

@Injectable()
export class OfferPdfService {
  private readonly engine = pdfEngine();
  private active = 0;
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
