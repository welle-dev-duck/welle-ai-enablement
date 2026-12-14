export const CustomerType = { PERSON: 'person', COMPANY: 'company' } as const;
export type CustomerType = (typeof CustomerType)[keyof typeof CustomerType];
