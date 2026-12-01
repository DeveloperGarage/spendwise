import { describe, expect, it } from '@jest/globals';

import {
  formatPaise,
  formatPaiseAsRupeeInput,
  formatRupeeDraft,
  groupIndian,
  paiseToRupeeDraft,
  parseWholeNumber,
  rupeeDraftToPaise,
  sanitizeRupeeInput,
  signedFormatPaise,
} from '@/lib/money';

describe('groupIndian', () => {
  it('leaves numbers up to three digits ungrouped', () => {
    expect(groupIndian(0)).toBe('0');
    expect(groupIndian(999)).toBe('999');
  });

  it('groups the last three digits, then pairs of digits', () => {
    expect(groupIndian(1000)).toBe('1,000');
    expect(groupIndian(123456)).toBe('1,23,456');
    expect(groupIndian(1234567)).toBe('12,34,567');
    expect(groupIndian(123456789)).toBe('12,34,56,789');
  });

  it('drops the sign and any fraction', () => {
    expect(groupIndian(-1234567)).toBe('12,34,567');
    expect(groupIndian(1234.99)).toBe('1,234');
  });
});

describe('signedFormatPaise', () => {
  it('prefixes negative amounts with a minus sign', () => {
    expect(signedFormatPaise(-40000)).toBe('- ₹400.00');
    expect(signedFormatPaise(-156050)).toBe('- ₹1,560.50');
  });
});

describe('parseWholeNumber', () => {
  it('parses digits and ignores everything else', () => {
    expect(parseWholeNumber('42')).toBe(42);
    expect(parseWholeNumber('1,000')).toBe(1000);
    expect(parseWholeNumber('a1b2c3')).toBe(123);
    expect(parseWholeNumber('-5')).toBe(5);
    expect(parseWholeNumber('12.5')).toBe(125);
  });

  it('returns 0 when there are no digits', () => {
    expect(parseWholeNumber('')).toBe(0);
    expect(parseWholeNumber('abc')).toBe(0);
  });
});

describe('sanitizeRupeeInput', () => {
  it('keeps digits and a decimal point as typed', () => {
    expect(sanitizeRupeeInput('')).toBe('');
    expect(sanitizeRupeeInput('1250')).toBe('1250');
    expect(sanitizeRupeeInput('12.5')).toBe('12.5');
    expect(sanitizeRupeeInput('12.')).toBe('12.');
    expect(sanitizeRupeeInput('.5')).toBe('.5');
  });

  it('drops rupee signs, spaces, grouping commas, and other characters', () => {
    expect(sanitizeRupeeInput('₹ 1,000')).toBe('1000');
    expect(sanitizeRupeeInput('a1b2')).toBe('12');
    expect(sanitizeRupeeInput('-50')).toBe('50');
  });

  it('keeps only the first decimal point and at most two decimals', () => {
    expect(sanitizeRupeeInput('12.345')).toBe('12.34');
    expect(sanitizeRupeeInput('1.2.3')).toBe('1.23');
    expect(sanitizeRupeeInput('1..5')).toBe('1.5');
  });
});

describe('formatPaise', () => {
  it('formats paise with rupee grouping', () => {
    expect(formatPaise(156000)).toBe('₹1,560.00');
    expect(formatPaise(-40000)).toBe('₹400.00');
    expect(formatPaise(3334)).toBe('₹33.34');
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