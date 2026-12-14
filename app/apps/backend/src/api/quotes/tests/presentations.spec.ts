import { describe, expect, it } from 'vitest';
import { randomUUIDv7 } from 'node:crypto';
import { PresentationsService } from '../services/presentations.service.js';

describe('PresentationsService', () => {
  it('assembles a commercial document using tenant-scoped read capabilities', async () => {
    const organizationId = randomUUIDv7();
    const quoteId = randomUUIDv7();
    const service = new PresentationsService(
      {
        get: async (scope) => {
          expect(scope).toBe(organizationId);
          return {
            name: 'Example business',
            preferredLanguage: 'en',
            defaultVatRate: 19,
            address: '',
            postalCode: '',
            city: '',
            country: 'DE',
            email: '',
            phone: '',
          };
        },
      },
      {
        documentBranding: async (scope) => {
          expect(scope).toBe(organizationId);
          return {
            documentLayout: 'studio',
            primaryColor: '#223344',
            accentColor: '#ddeeff',
            textColor: '#111111',
            footerText: 'Contact our office',
            defaultTerms: '14 days',
            companyDetails: '',
            logoDataUrl: null,
          };
        },
      },
      {
        getDocument: async (scope, resourceId) => {
          expect(scope).toBe(organizationId);
          expect(resourceId).toBe(quoteId);
          return {
            id: resourceId,
            title: 'Flooring quote',
            language: 'en',
            recipient: {
              name: 'Site office',
              email: '',
              phone: '',
              address: '',
              vatId: '',
            },
            site: 'Example site',
            validUntil: null,
            lines: [
              {
                description: 'Flooring',
                specification: '',
                quantity: 2,
                unit: 'm²',
                unitPrice: 50,
                vatRate: 19,
              },
            ],
          };
        },
      },
    );

    expect(await service.get(organizationId, quoteId)).toMatchObject({
      title: 'Flooring quote',
      reference: quoteId,
      recipient: { name: 'Site office' },
      business: { name: 'Example business' },
      branding: {
        layout: 'studio',
        primaryColor: '#223344',
        footer: 'Contact our office',
      },
      net: 100,
      tax: 19,
      gross: 119,
    });
  });
});
