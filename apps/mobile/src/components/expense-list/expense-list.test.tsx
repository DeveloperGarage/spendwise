import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react-native';

import {SkeletonBoundary} from '@/components/skeleton/skeleton-boundary';
import {ExpenseList} from './expense-list';

describe('ExpenseList', () => {
  it('shows a skeleton while loading and the empty state after loading', async () => {
    const {rerender} = await render(
      <SkeletonBoundary isLoading><ExpenseList expenses={[]} /></SkeletonBoundary>,
    );

    expect(screen.getByLabelText('Loading expenses')).toBeTruthy();
    expect(screen.queryByText('No expenses yet.')).toBeNull();

    await rerender(<SkeletonBoundary isLoading={false}><ExpenseList expenses={[]} /></SkeletonBoundary>);

    expect(screen.queryByLabelText('Loading expenses')).toBeNull();
    expect(screen.getByText('No expenses yet.')).toBeTruthy();
  });
});