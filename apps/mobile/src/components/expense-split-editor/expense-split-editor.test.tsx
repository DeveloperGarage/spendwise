import {describe, expect, it, jest} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react-native';

import {ExpenseSplitEditor} from '@/components/expense-split-editor/expense-split-editor';
import type {ExpenseSplitInitial, SplitValue} from '@/domain/models/expense';
import type {Member} from '@/domain/models/members';

const members: Member[] = [
  {id: 'a', displayName: 'Alice', email: 'alice@example.com'},
  {id: 'b', displayName: 'Bob', email: 'bob@example.com'},
  {id: 'c', displayName: 'Carol', email: 'carol@example.com'},
];

const TOTAL = 900;

function lastValue(onChange: jest.Mock<(value: SplitValue) => void>): SplitValue {
  const calls = onChange.mock.calls;
  return calls[calls.length - 1][0];
}

async function renderEditor(props: { initial?: ExpenseSplitInitial; readOnly?: boolean } = {}) {
  const onChange = jest.fn<(value: SplitValue) => void>();
  await render(<ExpenseSplitEditor members={members} total={TOTAL} onChange={onChange} {...props} />);
  return onChange;
}

const exactInitial: ExpenseSplitInitial = {
  mode: 'exact',
  selected: {a: true, b: true, c: true},
  amounts: {a: 300, b: 300, c: 300},
};

describe('ExpenseSplitEditor', () => {
  it('defaults to an equal split across all members', async () => {
    const onChange = await renderEditor();

    expect(screen.getByRole('button', {name: 'Equally'})).toBeSelected();
    expect(lastValue(onChange)).toEqual({
      splitMode: 'equal',
      split: [
        {memberId: 'a', amount: 300},
        {memberId: 'b', amount: 300},
        {memberId: 'c', amount: 300},
      ],
      inputsValid: true,
    });
  });

  it('excludes an unchecked member from the split', async () => {
    const onChange = await renderEditor();

    await fireEvent.press(screen.getByRole('checkbox', {name: /Bob/}));

    expect(lastValue(onChange).split).toEqual([
      {memberId: 'a', amount: 450},
      {memberId: 'c', amount: 450},
    ]);
  });

  it('seeds the initial mode and amounts in the edit flow', async () => {
    const onChange = await renderEditor({initial: exactInitial});

    expect(screen.getByRole('button', {name: 'Exact'})).toBeSelected();
    expect(screen.getByLabelText('Exact amount for Alice')).toHaveDisplayValue('3');
    expect(lastValue(onChange).splitMode).toBe('exact');
    expect(lastValue(onChange).split.map((line) => line.amount)).toEqual([300, 300, 300]);
  });

  it('computes shares from the current split when switching mode', async () => {
    const onChange = await renderEditor({initial: exactInitial});

    await fireEvent.press(screen.getByRole('button', {name: 'Shares'}));

    for (const member of members) {
      expect(screen.getByLabelText(`Share count for ${member.displayName}`)).toHaveDisplayValue('1');
    }

    await fireEvent.changeText(screen.getByLabelText('Share count for Alice'), '2');

    expect(lastValue(onChange)).toEqual({
      splitMode: 'shares',
      split: [
        {memberId: 'a', amount: 450},
        {memberId: 'b', amount: 225},
        {memberId: 'c', amount: 225},
      ],
      inputsValid: true,
    });
  });

  it('computes percentages summing to 100 when switching mode', async () => {
    const onChange = await renderEditor({initial: exactInitial});

    await fireEvent.press(screen.getByRole('button', {name: '%'}));

    const sum = members
      .map((member) => Number(screen.getByLabelText(`Percentage for ${member.displayName}`).props.value))
      .reduce((acc, n) => acc + n, 0);
    expect(sum).toBe(100);
    expect(screen.getByText(/Total: 100%/)).toBeTruthy();
    expect(lastValue(onChange).splitMode).toBe('percentage');
  });

  it('disables mode switching when read-only', async () => {
    await renderEditor({initial: exactInitial, readOnly: true});

    expect(screen.getByRole('button', {name: 'Shares'})).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', {name: 'Shares'}));
    expect(screen.getByRole('button', {name: 'Exact'})).toBeSelected();
  });
});
