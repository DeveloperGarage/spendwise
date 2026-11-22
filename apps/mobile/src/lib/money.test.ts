import { describe, expect, it } from '@jest/globals';

import {
  formatPaise,
  formatPaiseAsRupeeInput,
  formatRupeeDraft,
  paiseToRupeeDraft,
  rupeeDraftToPaise,
} from './money';

describe('formatPaise', () => {
  it('formats paise with rupee grouping', () => {
    expect(formatPaise(156000)).toBe('₹ 1,560.00');
    expect(formatPaise(-40000)).toBe('-₹ 400.00');
    expect(formatPaise(3334)).toBe('₹ 33.34');
  });
});

describe('rupee drafts', () => {
  it('keeps up to two decimal places and converts them to paise', () => {
    expect(formatRupeeDraft('10.5')).toBe('₹ 10.5');
    expect(formatRupeeDraft('₹ 1,200.50')).toBe('₹ 1,200.50');
    expect(formatRupeeDraft('10.509')).toBe('₹ 10.50');
    expect(rupeeDraftToPaise('10.5')).toBe(1050);
    expect(rupeeDraftToPaise('₹ 1,200.50')).toBe(120050);
    expect(rupeeDraftToPaise('4.35')).toBe(435);
    expect(rupeeDraftToPaise('10.')).toBe(1000);
  });

  it('prefills stored paise without dropping a fractional rupee', () => {
    expect(paiseToRupeeDraft(1050)).toBe('10.50');
    expect(paiseToRupeeDraft(40000)).toBe('400');
    expect(formatPaiseAsRupeeInput(40050)).toBe('₹ 400.50');
    expect(formatPaiseAsRupeeInput(0)).toBe('₹ 0');
  });
});