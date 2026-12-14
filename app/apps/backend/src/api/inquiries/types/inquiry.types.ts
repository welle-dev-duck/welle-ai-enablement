export const InquiryPages = [
  'index',
  'engineering',
  'management',
  'executive',
  'automatizalas',
] as const;
export type InquiryPage = (typeof InquiryPages)[number];
