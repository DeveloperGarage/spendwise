import { ExpenseDetail, ExpenseSplitInitial, SplitMode } from '@/domain/models/expense';
import type { ExpenseFundingInitial } from '@/components/expense-funding-editor/expense-funding-editor';
import {splitByWeights} from "@/lib/split";

const MAX_SHARE = 100;

export const gcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const next = y;
    y = x % y;
    x = next;
  }
  return x || 1;
}

export const gcdMany = (values: number[]): number => values.reduce((acc, value) =>
  gcd(acc, value), values[0] ?? 1);

/** Integer percents that sum to 100, derived from stored allocation paise. */
export const percentsFromSplitAmounts = (amounts: number[], total: number): number[] => {
  if (total <= 0 || amounts.length === 0) return amounts.map(() => 0);
  const raw = amounts.map((amount) => Math.floor((amount * 100) / total));
  const sum = raw.reduce((part, value) => part + value, 0);
  const gap = 100 - sum;
  if (gap !== 0) {
    let best = 0;
    for (let index = 1; index < amounts.length; index += 1) {
      if (amounts[index] > amounts[best]) best = index;
    }
    raw[best] += gap;
  }
  return raw;
};

const sum = (amounts: number[]) => {
  return amounts.reduce((a, b) => a + b, 0);
}

export const roundTrips = (shares: number[], amounts: number[]) => {
  const total = sum(amounts);
  const back = splitByWeights(total, shares);
  return back.every((v, i) => v === amounts[i]);
}

export const shareWeightsFromAmounts = (amounts: number[]): number[] | null => {
  const total = sum(amounts);
  if (total <= 0) return amounts.map(() => 1);

  const positive = amounts.filter(a => a > 0);
  const g = gcdMany(positive);
  const exact = amounts.map(a => (a > 0 ? a / g : 0));

  if (Math.max(...exact) <= MAX_SHARE && roundTrips(exact, amounts)) return exact;

  for (let possibleNumberOfShares = positive.length; possibleNumberOfShares <= MAX_SHARE; possibleNumberOfShares++) {
    const s = amounts.map(a => Math.round((a * possibleNumberOfShares) / total));
    if (s.reduce((a, b) => a + b, 0) !== possibleNumberOfShares) continue;
    const sg = gcdMany(s);
    const reduced = s.map(x => x / sg);
    if (roundTrips(reduced, amounts)) return reduced;
  }

  return null;
};

export const fundingInitialFromDetail = (
  fundingLines: ExpenseDetail['fundingLines'],
): ExpenseFundingInitial => {
  const selected: Record<string, boolean> = {};
  const amounts: Record<string, number> = {};
  for (const line of fundingLines) {
    selected[line.memberId] = true;
    amounts[line.memberId] = line.amount;
  }
  return { selected, amounts };
};

export const splitInitialFromDetail = (
  detail: ExpenseDetail,
  rosterMemberIds: string[],
): ExpenseSplitInitial => {
  const splitIds = new Set(detail.split.map((line) => line.memberId));
  const selected: Record<string, boolean> = {};
  for (const id of rosterMemberIds) {
    selected[id] = splitIds.has(id);
  }

  const amounts: Record<string, number> = {};
  detail.split.forEach((line) => {
    amounts[line.memberId] = line.amount;
  });

  return { mode: detail.splitMode as SplitMode, selected, amounts };
};