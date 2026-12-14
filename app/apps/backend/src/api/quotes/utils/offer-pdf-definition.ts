import type {
  Content,
  ContentStack,
  CustomTableLayout,
  TableCell,
  TDocumentDefinitions,
} from 'pdfmake/interfaces.js';
import { DocumentLayout } from '../../brandings/types/branding.types.js';
import type { OfferPresentation } from '../types/presentation.types.js';
import { positionNet } from './quote-totals.js';

const rule = '#d7dfdc';

function inkOn(background: string) {
  const [red, green, blue] = [1, 3, 5].map((offset) => {
    const channel = parseInt(background.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722 > 0.179
    ? '#000000'
    : '#ffffff';
}

function pad(size: number): CustomTableLayout {
  return {
    hLineWidth: () => 0,
    vLineWidth: () => 0,
    paddingTop: () => size,
    paddingBottom: () => size,
    paddingLeft: () => size,
    paddingRight: () => size,
  };
}

export function offerPdfDefinition(
  document: OfferPresentation,
  logo?: Content,
): TDocumentDefinitions {
  const { branding, business, recipient } = document;
  const { primaryColor: primary, accentColor: accent, layout } = branding;
  const en = document.language === 'en';
  const locale = en ? 'en-GB' : 'de-DE';
  const currency = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
  });
  const amounts = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const dates = new Intl.DateTimeFormat(locale, { timeZone: 'UTC' });
  const money = (value: number | null) =>
    value === null ? '—' : currency.format(value);
  const quotation = en ? 'Quotation' : 'Angebot';
  const issued = dates.format(new Date(document.issuedAt));
  const net = en ? 'Net total' : 'Summe netto';
  const vat = en ? 'VAT' : 'USt.';
  const gross = en ? 'Gross total' : 'Gesamt brutto';

  const heading = (text: string, fontSize: number, color = primary) => ({
    text,
    fontSize,
    color,
    font: 'WorkshopHeading',
    bold: true,
  });
  const contacts = [
    business.address,
    [`${business.postalCode} ${business.city}`.trim(), business.country]
      .filter(Boolean)
      .join(' · '),
    [business.email, business.phone].filter(Boolean).join(' · '),
    branding.companyDetails,
  ]
    .filter(Boolean)
    .join('\n');
  const masthead: Content = {
    columns: [
      {
        stack: [
          ...(logo ? [logo] : []),
          logo
            ? {
                text: business.name,
                bold: true,
                fontSize: 10,
                margin: [0, 5, 0, 0],
              }
            : heading(business.name, 17),
        ],
      },
      { text: contacts, alignment: 'right', fontSize: 8.5 },
    ],
    columnGap: 18,
    margin: [0, 0, 0, 17],
  };
  const recipientBlock: ContentStack = {
    stack: [
      heading(en ? 'Prepared for' : 'Empfänger', 9),
      { text: recipient.name, bold: true, margin: [0, 3, 0, 0] },
      {
        text: [
          recipient.address,
          recipient.email,
          recipient.phone,
          recipient.vatId,
        ]
          .filter(Boolean)
          .join('\n'),
        fontSize: 9,
      },
    ],
  };
  const details: ContentStack = {
    stack: [
      { text: issued, bold: true },
      ...(document.reference
        ? [{ text: document.reference, fontSize: 7.5 }]
        : []),
      ...(document.site
        ? [
            {
              text: `${en ? 'Site' : 'Baustelle'}: ${document.site}`,
              margin: [0, 5, 0, 0] as [number, number, number, number],
            },
          ]
        : []),
      ...(document.validUntil
        ? [
            {
              text: `${en ? 'Valid until' : 'Gültig bis'}: ${dates.format(new Date(document.validUntil))}`,
            },
          ]
        : []),
    ],
    fontSize: 9,
  };
  const parties: Content = {
    columns: [recipientBlock, { ...details, alignment: 'right' }],
    columnGap: 22,
    margin: [0, 0, 0, 15],
  };
  const title = document.title.trim() || quotation;
  const studio = layout === DocumentLayout.STUDIO;
  const blueprint = layout === DocumentLayout.BLUEPRINT;
  const editorial = layout === DocumentLayout.EDITORIAL;
  const studioInk = inkOn(primary);
  const mast: Content[] = [masthead];
  if (studio) {
    mast.push(
      {
        table: {
          widths: ['*'],
          body: [
            [
              {
                fillColor: primary,
                color: studioInk,
                stack: [
                  { text: quotation, fontSize: 10 },
                  heading(title, 29, studioInk),
                ],
              },
            ],
          ],
        },
        layout: pad(16),
        margin: [0, 0, 0, 15],
      },
      parties,
    );
  } else if (blueprint) {
    mast.push(
      {
        columns: [
          { width: '52%', stack: [heading(quotation, 10), heading(title, 25)] },
          { ...details, alignment: 'right' },
        ],
        columnGap: 18,
        margin: [0, 0, 0, 13],
      },
      {
        table: {
          widths: ['*'],
          body: [
            [{ ...recipientBlock, fillColor: accent, color: inkOn(accent) }],
          ],
        },
        layout: pad(9),
        margin: [0, 0, 0, 13],
      },
    );
  } else if (editorial) {
    mast.push(
      { ...heading(quotation, 10), alignment: 'center' },
      { ...heading(title, 31), alignment: 'center', margin: [0, 3, 0, 20] },
      parties,
    );
  } else {
    mast.push(
      { ...recipientBlock, margin: [0, 0, 0, 12] },
      heading(quotation, 27),
      { ...heading(title, 15), margin: [0, 3, 0, 7] },
      details,
    );
  }

  const descriptionLabel = en ? 'Service' : 'Leistung';
  const unitLabel = en ? 'Unit price' : 'Einzelpreis';
  const header = [
    ...(blueprint ? [en ? 'No.' : 'Nr.'] : []),
    descriptionLabel,
    en ? 'Quantity' : 'Menge',
    unitLabel,
    en ? 'Net total' : 'Gesamt netto',
  ].map((text, index): TableCell => ({
    text,
    fillColor: accent,
    color: inkOn(accent),
    bold: true,
    fontSize: 8,
    alignment: index > (blueprint ? 1 : 0) ? 'right' : 'left',
  }));
  const lines = document.lines.map((line, index) => {
    const position = String(index + 1).padStart(2, '0');
    const quantity =
      line.quantity === null
        ? '—'
        : `${amounts.format(line.quantity)} ${line.unit}`;
    const vatRate = `${amounts.format(line.vatRate)} % ${vat}`;
    const price = money(line.unitPrice);
    const total = money(positionNet(line));
    const description: ContentStack = {
      stack: [
        editorial
          ? { text: line.description || '—', bold: true }
          : {
              text: [
                { text: line.description || '—', bold: true },
                { text: `  ·  ${vatRate}`, fontSize: 7.5 },
              ],
            },
        ...(line.specification
          ? [
              {
                text: line.specification,
                margin: [0, 3, 0, 0] as [number, number, number, number],
              },
            ]
          : []),
      ],
    };
    return { position, quantity, vatRate, price, total, description };
  });
  const positions: Content = editorial
    ? {
        table: {
          widths: [23, '*', 98],
          headerRows: 1,
          body: [
            [
              '',
              { text: descriptionLabel, bold: true, color: primary },
              { text: net, bold: true, alignment: 'right', color: primary },
            ],
            ...lines.map(
              ({
                position,
                quantity,
                vatRate,
                price,
                total,
                description,
              }): TableCell[] => [
                heading(position, 12),
                {
                  stack: [
                    description,
                    {
                      text: `${quantity}  ·  ${unitLabel} ${price}  ·  ${vatRate}`,
                      fontSize: 8,
                      margin: [0, 6, 0, 0],
                    },
                  ],
                },
                { ...heading(total, 13), alignment: 'right' },
              ],
            ),
          ],
        },
        layout: {
          ...pad(7),
          hLineWidth: () => 0.5,
          hLineColor: () => rule,
        },
        margin: [0, 6, 0, 18],
      }
    : {
        table: {
          headerRows: 1,
          widths: blueprint ? [21, '*', 55, 75, 79] : ['*', 58, 76, 80],
          body: [
            header,
            ...lines.map(
              ({
                position,
                quantity,
                price,
                total,
                description,
              }): TableCell[] => [
                ...(blueprint
                  ? [{ text: position, bold: true, color: primary }]
                  : []),
                description,
                { text: quantity, alignment: 'right' },
                { text: price, alignment: 'right' },
                { text: total, alignment: 'right', bold: studio || blueprint },
              ],
            ),
          ],
        },
        layout: {
          ...pad(6),
          hLineWidth: (index) => (index === 0 && !blueprint ? 0 : 0.45),
          vLineWidth: () => (blueprint ? 0.4 : 0),
          hLineColor: () => rule,
          vLineColor: () => rule,
        },
        fontSize: 9,
        margin: [0, 11, 0, 15],
      };

  const totals: Content = {
    unbreakable: true,
    columns: [
      ...(blueprint || editorial ? [{ text: '', width: '*' }] : []),
      {
        width: blueprint || editorial ? 220 : '*',
        table: {
          widths: ['*', 109],
          body: [
            [net, { text: money(document.net), alignment: 'right' }],
            [
              en ? 'VAT' : 'Umsatzsteuer',
              { text: money(document.tax), alignment: 'right' },
            ],
            [
              {
                text: gross,
                bold: true,
                fillColor: studio ? primary : accent,
                color: studio ? studioInk : inkOn(accent),
              },
              {
                ...heading(
                  money(document.gross),
                  studio ? 15 : 12,
                  studio ? studioInk : inkOn(accent),
                ),
                fillColor: studio ? primary : accent,
                alignment: 'right',
              },
            ],
          ],
        },
        layout: pad(6),
      },
    ],
  };

  const left = blueprint ? 57 : 44;
  const content: Content[] = [...mast, positions, totals];
  if (branding.terms)
    content.push({
      text: branding.terms,
      fontSize: 9,
      lineHeight: 1.25,
      margin: [0, 16, 0, 0],
    });
  if (branding.footer)
    content.push({
      text: branding.footer,
      fontSize: 8,
      lineHeight: 1.25,
      margin: [0, 11, 0, 0],
    });

  return {
    pageSize: 'A4',
    pageMargins: [left, 42, 44, 44],
    background: (_page, size) => ({
      canvas: blueprint
        ? [
            {
              type: 'rect',
              x: 27,
              y: 42,
              w: 4,
              h: size.height - 86,
              color: primary,
            },
          ]
        : studio
          ? [
              {
                type: 'polyline',
                closePath: true,
                color: primary,
                points: [
                  { x: 0, y: 0 },
                  { x: size.width, y: 0 },
                  { x: size.width, y: 24 },
                  { x: size.width * 0.68, y: 8 },
                  { x: 0, y: 8 },
                ],
              },
            ]
          : editorial
            ? [
                {
                  type: 'line',
                  x1: 44,
                  y1: 31,
                  x2: size.width - 44,
                  y2: 31,
                  lineWidth: 1.4,
                  lineColor: primary,
                },
              ]
            : [],
    }),
    content,
    defaultStyle: {
      font: 'WorkshopBody',
      fontSize: 10,
      color: branding.textColor,
      lineHeight: 1.18,
    },
    footer: (page, pages) => ({
      columns: [
        { text: business.name, width: '*', noWrap: true, ellipsis: true },
        {
          text: `${en ? 'Page' : 'Seite'} ${page} / ${pages}`,
          width: 'auto',
          alignment: 'right',
        },
      ],
      columnGap: 10,
      fontSize: 7.5,
      margin: [left, 11, 44, 0],
    }),
    ...(document.draft
      ? {
          watermark: {
            text: en ? 'Draft' : 'Entwurf',
            color: '#aaaaaa',
            opacity: 0.11,
            bold: true,
          },
        }
      : {}),
    info: { title: document.title, author: business.name, subject: quotation },
  };
}
