import type { TDocumentDefinitions } from 'pdfmake/interfaces.js';
import type { CertificateDto } from '../dtos/certificate.response.dto.js';

export function certificatePdf(
  item: Omit<CertificateDto, 'ready'>,
  url: string,
): TDocumentDefinitions {
  const blue = '#244BE5',
    ink = '#101522';
  return {
    info: {
      title: 'Welle · ' + item.course,
      author: 'Welle',
      creationDate: new Date(item.date),
    },
    pageSize: 'A4',
    pageOrientation: 'landscape',
    pageMargins: [64, 50, 64, 44],
    defaultStyle: { font: 'WorkshopBody', color: ink, fontSize: 13 },
    background: {
      canvas: [
        { type: 'rect', x: 0, y: 0, w: 842, h: 595, color: '#F7F9FF' },
        { type: 'rect', x: 0, y: 0, w: 16, h: 595, color: blue },
        { type: 'ellipse', x: 779, y: 26, r1: 122, r2: 122, color: '#DEE7FF' },
        { type: 'ellipse', x: 779, y: 26, r1: 80, r2: 80, color: blue },
        {
          type: 'line',
          x1: 64,
          y1: 394,
          x2: 778,
          y2: 394,
          lineColor: '#B9C9E6',
          lineWidth: 1,
        },
      ],
    },
    content: [
      { text: 'Welle.', font: 'WorkshopHeading', bold: true, fontSize: 34 },
      {
        text: 'KURZUSTANÚSÍTVÁNY',
        characterSpacing: 3,
        bold: true,
        color: blue,
        margin: [0, 42, 0, 20],
      },
      {
        text: item.name,
        font: 'WorkshopHeading',
        bold: true,
        fontSize: item.name.length > 42 ? 24 : 40,
      },
      {
        text: 'sikeresen teljesítette a következő kurzust',
        margin: [0, 10, 0, 12],
      },
      {
        text: item.course,
        font: 'WorkshopHeading',
        fontSize: 26,
        bold: true,
        color: blue,
      },
      {
        absolutePosition: { x: 64, y: 428 },
        stack: [
          { text: 'Teljesítés napja', fontSize: 11, color: blue, bold: true },
          {
            text: item.date + '   /   ' + item.version + '. változat',
            margin: [0, 6, 0, 20],
          },
          {
            text: 'Tanúsítvány azonosítója',
            fontSize: 11,
            color: blue,
            bold: true,
          },
          { text: item.id, fontSize: 12, margin: [0, 6, 0, 10] },
          {
            text: 'Hitelesség ellenőrzése',
            link: url,
            color: blue,
            decoration: 'underline',
            fontSize: 11,
          },
        ],
      },
      {
        qr: url,
        fit: 124,
        background: '#FFFFFF',
        foreground: ink,
        absolutePosition: { x: 650, y: 421 },
      },
    ],
  };
}
