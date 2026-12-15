import type { ReportRowDto } from '../dtos/report.response.dto.js';
const labels = {
  new: 'Még nem kezdte el',
  started: 'Folyamatban',
  completed: 'Teljesítve',
};
function cell(text: string) {
  const value = /^(?:[\t\r\n]|\s*[=+@-])/u.test(text) ? "'" + text : text;
  return '"' + value.replaceAll('"', '""') + '"';
}
const date = (value: Date | null) =>
  value?.toLocaleDateString('hu-HU', { timeZone: 'Europe/Budapest' }) ?? '';
export function reportCsv(rows: ReportRowDto[]) {
  const table = [
    [
      'E-mail-cím',
      'Kurzus',
      'Állapot',
      'Haladás',
      'Utolsó aktivitás',
      'Teljesítés',
    ],
    ...rows.map((r) => [
      r.email,
      r.course,
      labels[r.status],
      r.progress + '%',
      date(r.lastActivity),
      date(r.completedAt),
    ]),
  ];
  return (
    '\ufeff' + table.map((row) => row.map(cell).join(';')).join('\r\n') + '\r\n'
  );
}
