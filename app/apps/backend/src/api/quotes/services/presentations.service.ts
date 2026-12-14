import { Inject, Injectable } from '@nestjs/common';
import { DOCUMENT_BRANDING } from '../../brandings/brandings.tokens.js';
import { SaveBrandingDto } from '../../brandings/dtos/branding.request.dto.js';
import type { DocumentBrandingReader } from '../../brandings/interfaces/document-branding.interface.js';
import type { DocumentBusinessProfileReader } from '../../organizations/interfaces/document-business-profile.interface.js';
import { DOCUMENT_BUSINESS_PROFILE } from '../../organizations/organizations.tokens.js';
import type { QuoteDocumentReader } from '../interfaces/quote-document.interface.js';
import { QUOTE_DOCUMENT } from '../quotes.tokens.js';
import { quoteTotals } from '../utils/quote-totals.js';
import type { BrandingPreviewDto } from '../dtos/presentation.request.dto.js';
import type {
  OfferPresentation,
  QuoteDocument,
} from '../types/presentation.types.js';

@Injectable()
export class PresentationsService {
  constructor(
    @Inject(DOCUMENT_BUSINESS_PROFILE)
    private readonly business: DocumentBusinessProfileReader,
    @Inject(DOCUMENT_BRANDING)
    private readonly brandings: DocumentBrandingReader,
    @Inject(QUOTE_DOCUMENT) private readonly quotes: QuoteDocumentReader,
  ) {}

  async get(organizationId: string, id: string) {
    return this.snapshot(
      organizationId,
      await this.quotes.getDocument(organizationId, id),
    );
  }

  private async snapshot(
    organizationId: string,
    row?: QuoteDocument,
    input?: BrandingPreviewDto,
  ): Promise<OfferPresentation> {
    const [business, branding] = await Promise.all([
      this.business.get(organizationId),
      this.brandings.documentBranding(
        organizationId,
        input?.logo_upload_intent_id,
      ),
    ]);
    const language = row?.language || business.preferredLanguage;
    const lines = row?.lines ?? [
      {
        description:
          language === 'de'
            ? 'Fassadendämmung anbringen'
            : 'Install facade insulation',
        specification: '16 cm',
        quantity: 24,
        unit: 'm²',
        unitPrice: 87.5,
        vatRate: business.defaultVatRate,
      },
    ];
    const override = input ? SaveBrandingDto.toInput(input) : undefined;
    const totals = quoteTotals(lines);
    return {
      title: row?.title || (language === 'de' ? 'Angebot' : 'Quotation'),
      reference: row?.id || '',
      language,
      recipient: row?.recipient || {
        name: language === 'de' ? 'Beispielkunde' : 'Example customer',
        email: '',
        address: '',
        phone: '',
        vatId: '',
      },
      lines,
      net: totals.net,
      tax: totals.tax,
      gross: totals.gross,
      business: {
        name: business.name,
        address: business.address,
        postalCode: business.postalCode,
        city: business.city,
        country: business.country,
        email: business.email,
        phone: business.phone,
      },
      branding: {
        layout: override?.documentLayout ?? branding.documentLayout,
        primaryColor: override?.primaryColor ?? branding.primaryColor,
        accentColor: override?.accentColor ?? branding.accentColor,
        textColor: override?.textColor ?? branding.textColor,
        footer: override?.footerText ?? branding.footerText,
        terms: override?.defaultTerms ?? branding.defaultTerms,
        companyDetails: override?.companyDetails ?? branding.companyDetails,
      },
      site: row?.site || '',
      issuedAt: new Date().toISOString(),
      validUntil: row?.validUntil?.toISOString() ?? null,
      logoDataUrl: branding.logoDataUrl,
      draft: true,
    };
  }

  async preview(organizationId: string, input: BrandingPreviewDto) {
    const row = input.quoteId
      ? await this.quotes.getDocument(organizationId, input.quoteId)
      : undefined;
    return this.snapshot(organizationId, row, input);
  }
}
