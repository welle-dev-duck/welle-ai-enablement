import { describe, expect, it } from 'vitest';
import { changeRecipientSnapshot } from './change-recipient-snapshot.js';

describe('changeRecipientSnapshot', () => {
  it('initializes a standalone snapshot and trims the name and email', () => {
    expect(
      changeRecipientSnapshot(null, null, {
        name: '  Building office  ',
        email: '  office@example.test  ',
      }),
    ).toEqual({
      recipient: {
        name: 'Building office',
        email: 'office@example.test',
        address: '',
        phone: '',
        vatId: '',
      },
      reviewed: false,
      status: 'draft',
    });
  });

  it('preserves omitted fields, clears an explicitly empty field, and marks linked quotes prepared', () => {
    const snapshot = {
      name: 'Building office',
      email: 'old@example.test',
      address: 'Werkstraße 2',
      phone: '5550100',
      vatId: 'DE123',
    };

    expect(
      changeRecipientSnapshot(snapshot, 'linked-project', { email: '' }),
    ).toEqual({
      recipient: { ...snapshot, email: '' },
      reviewed: false,
      status: 'prepared',
    });
    expect(snapshot.email).toBe('old@example.test');
  });
});
