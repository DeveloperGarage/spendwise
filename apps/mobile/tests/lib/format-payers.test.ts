import { describe, expect, it } from '@jest/globals';

import { formatPayersLine } from '@/lib/format-payers';

describe('formatPayersLine', () => {
  it('falls back to "Someone" with the gross amount when there are no payers', () => {
    expect(formatPayersLine([], 120000)).toBe('Someone paid ₹1,200.00');
  });

  it('names a single payer with their amount', () => {
    expect(formatPayersLine([{ displayName: 'Aman', amount: 50000 }], 50000)).toBe(
      'Aman paid ₹500.00',
    );
  });

  it('names both payers when there are two', () => {
    expect(
      formatPayersLine(
        [
          { displayName: 'Aman', amount: 30000 },
          { displayName: 'Riya', amount: 20000 },
        ],
        50000,
      ),
    ).toBe('Aman paid ₹300.00 · Riya paid ₹200.00');
  });

  it('summarises three or more payers with the gross amount', () => {
    expect(
      formatPayersLine(
        [
          { displayName: 'Aman', amount: 10000 },
          { displayName: 'Riya', amount: 10000 },
          { displayName: 'Kabir', amount: 10000 },
        ],
        30000,
      ),
    ).toBe('3 people paid ₹300.00');
  });
});
