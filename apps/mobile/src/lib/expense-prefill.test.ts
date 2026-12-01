import {describe, expect, it, jest} from '@jest/globals';

import {ExpenseDetail} from '@/domain/models/expense';
import {
  gcd,
  gcdMany,
  percentsFromSplitAmounts,
  roundTrips,
  shareWeightsFromAmounts,
  splitInitialFromDetail,
} from './expense-prefill';

describe("expense-prefill", () => {

  describe("gcd", () => {
    it('should return the GCD of two numbers', () => {
      expect(gcd(12, 18)).toBe(6);
      expect(gcd(100, 25)).toBe(25);
      expect(gcd(7, 3)).toBe(1);
      expect(gcd(-12, 18)).toBe(6);
      expect(gcd(0, 5)).toBe(5);
      expect(gcd(5, 0)).toBe(5);
      expect(gcd(0, 0)).toBe(1);
    });

    it('should return the GCD of the provided list of numbers', () => {
      expect(gcdMany([12, 18, 24])).toBe(6);
    });
  });

  describe('percentsFromSplitAmounts', () => {
    it('derives percents that sum to 100', () => {
      expect(percentsFromSplitAmounts([500, 300, 200], 1000)).toEqual([50, 30, 20]);
      expect(percentsFromSplitAmounts([334, 333, 333], 1000).reduce((a, b) => a + b, 0)).toBe(100);
    });
  });

  describe("roundTrips", () => {
    it('should return true for correct share values', () => {
      expect(roundTrips([2, 1, 1], [600, 300, 300])).toBe(true);
      expect(roundTrips([11, 2, 8, 1], [100000, 18182, 72727, 9091])).toBe(true);
    });

    it('should return false for incorrect share values', () => {
      expect(roundTrips([2, 1, 1], [600, 300, 200])).toBe(false);
    });
  });

  describe("shareWeightsFromAmounts", () => {
    it('should return smallest integer share weights', () => {
      expect(shareWeightsFromAmounts([600, 300, 300])).toEqual([2, 1, 1]);
      expect(shareWeightsFromAmounts([100000, 18182, 72727, 9091])).toEqual([11, 2, 8, 1]);
    });

    it('should return null for amounts that cannot be represented as integer share weights', () => {
      expect(shareWeightsFromAmounts([600, 301, 200])).toBeNull();
    });
  });

  describe('splitInitialFromDetail', () => {
    const detail = (overrides: Partial<ExpenseDetail>): ExpenseDetail => ({
      id: 'e1',
      voided: false,
      version: 1,
      note: '',
      occurredOn: '2026-11-30',
      categoryId: 'c1',
      fundingLines: [],
      amount: 1101,
      splitMode: 'exact',
      split: [
        {memberId: 'a', amount: 600},
        {memberId: 'b', amount: 301},
        {memberId: 'c', amount: 200},
      ],
      ...overrides,
    });

    it('returns the saved mode, roster selection and per-member amounts', () => {
      expect(splitInitialFromDetail(detail({}), ['a', 'b', 'c', 'd'])).toEqual({
        mode: 'exact',
        selected: {a: true, b: true, c: true, d: false},
        amounts: {a: 600, b: 301, c: 200},
      });
    });

    it('does not infer share weights while loading', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      splitInitialFromDetail(detail({}), ['a', 'b', 'c']);
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });
  });

});