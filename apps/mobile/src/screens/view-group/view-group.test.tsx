import {afterEach, describe, expect, it, jest} from '@jest/globals';
import {act, render, screen} from '@testing-library/react-native';

import {ActivityList} from '@/components/activity-list';
import {BalanceList} from '@/components/balance-list';
import {SummaryList} from '@/components/summary-list';
import type {GetExpense} from '@/domain/models/expense';
import type {Group} from '@/domain/models/group';
import {getExpensesForGroup, getGroupById} from '@/lib/api/groups';
import {ViewGroupScreen} from './view-group';

jest.mock('expo-router', () => ({
  router: {push: jest.fn()},
  useLocalSearchParams: () => ({id: 'group-1'}),
  useFocusEffect: (callback: () => void) =>
    jest.requireActual<typeof import('react')>('react').useEffect(callback, [callback]),
}));

jest.mock('@/hooks/use-go-back', () => ({useGoBack: () => jest.fn()}));
jest.mock('@/lib/session', () => ({useMe: () => ({data: {id: 'user-1'}})}));
jest.mock('@/lib/api/groups', () => ({
  getGroupById: jest.fn(),
  getExpensesForGroup: jest.fn(),
  getBalancesForGroup: jest.fn(),
}));
jest.mock('@/components/expense-list', () => {
  const {Text} = jest.requireActual<typeof import('react-native')>('react-native');
  const {useSkeletonLoading} = jest.requireActual<typeof import('@/components/skeleton/skeleton-boundary')>(
    '@/components/skeleton/skeleton-boundary',
  );

  return {
    ExpenseList: function ExpenseList() {
      return <Text>{useSkeletonLoading() ? 'Expenses loading' : 'Expenses ready'}</Text>;
    },
  };
});

describe('ViewGroupScreen expenses loading', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(['success', 'failure'] as const)('clears loading after a request %s', async (outcome) => {
    let resolveExpenses!: (value: GetExpense) => void;
    let rejectExpenses!: (reason: Error) => void;
    jest.mocked(getExpensesForGroup).mockReturnValue(new Promise((resolve, reject) => {
      resolveExpenses = resolve;
      rejectExpenses = reject;
    }));
    jest.mocked(getGroupById).mockResolvedValue({
      id: 'group-1', name: 'Friends', userId: 'user-1', currency: 'INR', balance: 0, members: [],
    });
    jest.spyOn(console, 'error').mockImplementation(() => {});

    await render(<ViewGroupScreen />);

    expect(screen.getByText('Expenses loading')).toBeTruthy();

    await act(async () => {
      if (outcome === 'success') {
        resolveExpenses({expenses: [], nextCursor: null});
      } else {
        rejectExpenses(new Error('Request failed'));
      }
    });

    expect(screen.getByText('Expenses ready')).toBeTruthy();
  });

  it('shows group title and balance placeholders until group data arrives', async () => {
    let resolveGroup!: (value: Group) => void;
    jest.mocked(getGroupById).mockReturnValue(new Promise((resolve) => {
      resolveGroup = resolve;
    }));
    jest.mocked(getExpensesForGroup).mockResolvedValue({expenses: [], nextCursor: null});

    await render(<ViewGroupScreen />);

    expect(screen.getByLabelText('Loading group name')).toBeTruthy();
    expect(screen.getByLabelText('Loading balance status')).toBeTruthy();
    expect(screen.getByLabelText('Loading balance amount')).toBeTruthy();

    await act(async () => {
      resolveGroup({
        id: 'group-1', name: 'Friends', userId: 'user-1', currency: 'INR', balance: 100,
        members: [],
      });
    });

    expect(screen.queryByLabelText('Loading group name')).toBeNull();
    expect(screen.queryByLabelText('Loading balance status')).toBeNull();
    expect(screen.queryByLabelText('Loading balance amount')).toBeNull();
    expect(screen.getByText('Friends')).toBeTruthy();
    expect(screen.getByText('You are owed')).toBeTruthy();
  });
});

describe('View group tab skeletons', () => {
  it('switches balances from loading to results, empty, and error states', async () => {
    const {rerender} = await render(<BalanceList balances={null} loading />);
    expect(screen.getByLabelText('Loading balances')).toBeTruthy();

    await rerender(<BalanceList balances={{members: [{id: 'member', displayName: 'Alex', balance: 100}], suggestion: []}} />);
    expect(screen.queryByLabelText('Loading balances')).toBeNull();
    expect(screen.getByText('Alex')).toBeTruthy();

    await rerender(<BalanceList balances={{members: [], suggestion: []}} />);
    expect(screen.getByText('Everyone is settled up.')).toBeTruthy();

    await rerender(<BalanceList balances={null} error="Could not load balances." />);
    expect(screen.getByText('Could not load balances.')).toBeTruthy();
  });

  it('switches summary from loading to results, empty, and error states', async () => {
    const {rerender} = await render(<SummaryList summary={null} loading />);
    expect(screen.getByLabelText('Loading summary')).toBeTruthy();

    await rerender(<SummaryList summary={{currency: 'INR', total: 100, members: [{id: 'member', displayName: 'Alex', share: 100}], categories: []}} />);
    expect(screen.queryByLabelText('Loading summary')).toBeNull();
    expect(screen.getByText('Alex')).toBeTruthy();

    await rerender(<SummaryList summary={null} />);
    expect(screen.getByText('No summary data.')).toBeTruthy();

    await rerender(<SummaryList summary={null} error="Could not load summary." />);
    expect(screen.getByText('Could not load summary.')).toBeTruthy();
  });

  it('switches activity from loading to results, empty, and error states', async () => {
    const {rerender} = await render(<ActivityList activities={null} loading />);
    expect(screen.getByLabelText('Loading activity')).toBeTruthy();

    await rerender(<ActivityList activities={[{id: 'activity', at: '2026-12-10', actor: {id: 'member', displayName: 'Alex'}, kind: 'expense', action: 'created', subjectId: 'expense', snapshot: {note: 'Dinner', amount: 100}}]} />);
    expect(screen.queryByLabelText('Loading activity')).toBeNull();
    expect(screen.getByText(/Alex added expense Dinner/)).toBeTruthy();

    await rerender(<ActivityList activities={[]} />);
    expect(screen.getByText('No activity yet.')).toBeTruthy();

    await rerender(<ActivityList activities={null} error="Could not load activity." />);
    expect(screen.getByText('Could not load activity.')).toBeTruthy();
  });
});