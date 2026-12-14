import { QuoteStatus, type Recipient } from '../types/quote.types.js';

export function changeRecipientSnapshot(
  current: Recipient | null,
  projectId: string | null,
  patch: Partial<Recipient>,
) {
  return {
    recipient: {
      name: (patch.name ?? current?.name ?? '').trim(),
      email: (patch.email ?? current?.email ?? '').trim(),
      address: patch.address ?? current?.address ?? '',
      phone: patch.phone ?? current?.phone ?? '',
      vatId: patch.vatId ?? current?.vatId ?? '',
    },
    reviewed: false,
    status: projectId ? QuoteStatus.PREPARED : QuoteStatus.DRAFT,
  };
}
