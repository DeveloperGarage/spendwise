import { ExpenseDetail, SplitMode } from '@/domain/models/expense';
import type { ExpenseSplitInitial } from '@/components/expense-split-editor/expense-split-editor';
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
export function percentsFromSplitAmounts(amounts: number[], total: number): number[] {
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
}

const sum = (amounts: number[]) => {
  return amounts.reduce((a, b) => a + b, 0);
}

export const roundTrips = (shares: number[], amounts: number[]) => {
  const total = sum(amounts);
  const back = splitByWeights(total, shares); // your existing forward function
  return back.every((v, i) => v === amounts[i]);
}

export function shareWeightsFromAmounts(amounts: number[]): number[] | null {
  const total = sum(amounts);
  if (total <= 0) return amounts.map(() => 1);

  const positive = amounts.filter(a => a > 0);
  const g = gcdMany(positive);
  const exact = amounts.map(a => (a > 0 ? a / g : 0));

  // 1. Exact GCD result, only if it's small and round-trips
  if (Math.max(...exact) <= MAX_SHARE && roundTrips(exact, amounts)) return exact;

  // 2. Approximate search for rounding noise (the equal-split case)
  for (let possibleNumberOfShares = positive.length; possibleNumberOfShares <= MAX_SHARE; possibleNumberOfShares++) {
    const s = amounts.map(a => Math.round((a * possibleNumberOfShares) / total));
    if (s.reduce((a, b) => a + b, 0) !== possibleNumberOfShares) continue;
    const sg = gcdMany(s);
    const reduced = s.map(x => x / sg);
    if (roundTrips(reduced, amounts)) return reduced;
  }

  return null; // caller falls back to exact mode with the message
}

/** Build funding editor seed from GET expense detail funding lines. */
export function fundingInitialFromDetail(
  fundingLines: ExpenseDetail['fundingLines'],
): ExpenseFundingInitial {
  const selected: Record<string, boolean> = {};
  const amounts: Record<string, number> = {};
  for (const line of fundingLines) {
    selected[line.memberId] = true;
    amounts[line.memberId] = line.amount;
  }
  return { selected, amounts };
}

/** Build split editor seed from GET expense detail and full group roster ids. */
export function splitInitialFromDetail(
  detail: ExpenseDetail,
  rosterMemberIds: string[],
): ExpenseSplitInitial {
  const splitIds = new Set(detail.split.map((line) => line.memberId));
  const selected: Record<string, boolean> = {};
  for (const id of rosterMemberIds) {
    selected[id] = splitIds.has(id);
  }

  const mode = detail.splitMode as SplitMode;
  const amounts = detail.split.map((line) => line.amount);
  const byMember: Record<string, number> = {};
  detail.split.forEach((line) => {
    byMember[line.memberId] = line.amount;
  });

  const exactInput: Record<string, number> = { ...byMember };
  const percentInput: Record<string, number> = {};
  const sharesInput: Record<string, number> = {};

  const percents = percentsFromSplitAmounts(amounts, detail.amount);
  const weights = shareWeightsFromAmounts(amounts);

  if (weights === null) {
    console.error(`Cannot derive share weights · Please edit manually`);
  }

  detail.split.forEach((line, index) => {
    percentInput[line.memberId] = percents[index] ?? 0;
    sharesInput[line.memberId] = weights? weights[index] : 1;
  });

  return {
    mode,
    selected,
    exactInput,
    percentInput,
    sharesInput,
  };
}