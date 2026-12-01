import {Member, MemberValues} from "@/domain/models/members";

type FundingLine = {
  memberId: Member["id"];
  amount: number;
};

export type SplitLine = {
  memberId: Member["id"];
  amount: number;
};

/** The split modes the API accepts (see apps/api/src/expenses/parse-body.ts). */
export type SplitMode = "equal" | "exact" | "percentage" | "shares";

/** Saved split used to seed the split editor in the edit flow. */
export type ExpenseSplitInitial = {
  mode: SplitMode;
  selected: Record<Member["id"], boolean>;
  /** Resolved amount per participant, in paise. */
  amounts: MemberValues;
};

export type PostExpense = {
  note: string,
  occurredOn: string,
  amount: number,
  splitMode: SplitMode,
  split: SplitLine[],
  categoryId: string,
  fundingLines: FundingLine[]
};

export type PutExpense = PostExpense & {
  version: number;
};

/** GET /groups/:groupId/expenses/:expenseId — edit form payload. */
export type ExpenseDetail = PutExpense & {
  id: string;
  voided: boolean;
};

/** The resolved output of the split editor: the chosen mode + per-participant amounts. */
export type SplitValue = {
  splitMode: SplitMode;
  split: SplitLine[];
  inputsValid: boolean;
};

export type Expense = {
  id: string,
  note: string,
  occurredOn: string,
  amount: number,
  version: number,
  payers: { id: string; displayName: string; amount: number }[];
  caller: { paid: number, share: number, effect: string, effectAmount: number },
  category: { id: string, name: string },
  voided: boolean
};

export type GetExpense = {
  expenses: Expense[],
  nextCursor: string | null
};