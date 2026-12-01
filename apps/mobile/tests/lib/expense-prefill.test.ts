import {describe, expect, it, jest} from '@jest/globals';

import {ExpenseDetail} from '@/domain/models/expense';
import {
  fundingInitialFromDetail,
  gcd,
  gcdMany,
  percentsFromSplitAmounts,
  roundTrips,
  shareWeightsFromAmounts,
  splitInitialFromDetail,
} from '@/lib/expense-prefill';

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
      expect(gcdMany([])).toBe(1);
    });
  });

  describe('percentsFromSplitAmounts', () => {
    it('derives percents that sum to 100', () => {
      expect(percentsFromSplitAmounts([500, 300, 200], 1000)).toEqual([50, 30, 20]);
      expect(percentsFromSplitAmounts([334, 333, 333], 1000).reduce((a, b) => a + b, 0)).toBe(100);
    });

    it('gives the rounding gap to the largest amount', () => {
      expect(percentsFromSplitAmounts([1, 2, 0], 3)).toEqual([33, 67, 0]);
      expect(percentsFromSplitAmounts([1, 1, 1], 3)).toEqual([34, 33, 33]);
    });

    it('returns zeros when the total is not positive or there are no amounts', () => {
      expect(percentsFromSplitAmounts([100, 200], 0)).toEqual([0, 0]);
      expect(percentsFromSplitAmounts([], 100)).toEqual([]);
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

    it('should give every member one share when the total is not positive', () => {
      expect(shareWeightsFromAmounts([0, 0])).toEqual([1, 1]);
    });

    it('should keep zero amounts as zero shares', () => {
      expect(shareWeightsFromAmounts([600, 0, 300])).toEqual([2, 0, 1]);
    });

    it('should search for a small share count when exact weights exceed the maximum', () => {
      expect(shareWeightsFromAmounts([3334, 3333, 3333])).toEqual([1, 1, 1]);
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

  describe('fundingInitialFromDetail', () => {
    it('should return the selected members and their amounts', () => {
      const fundingLines = [
        { memberId: 'a', amount: 500 },
        { memberId: 'b', amount: 300 },
      ];
      const result = fundingInitialFromDetail(fundingLines);
      expect(result).toEqual({
        selected: { a: true, b: true },
        amounts: { a: 500, b: 300 },
      });
    });

    it('should return empty selection and amounts when there are no funding lines', () => {
      expect(fundingInitialFromDetail([])).toEqual({ selected: {}, amounts: {} });
    });
  })

});