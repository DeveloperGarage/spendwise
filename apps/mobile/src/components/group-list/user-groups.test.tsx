import {describe, expect, it, jest} from '@jest/globals';
import {render, screen} from '@testing-library/react-native';

import {ShowGroups} from './user-groups';

const groups = Array.from({length: 5}, (_, index) => ({
  id: `group-${index}`,
  name: `Group ${index}`,
  balance: 0,
  memberCount: 2,
}));

describe('ShowGroups', () => {
  it('shows the skeleton while loading, then displays the groups up to the limit', async () => {
    const onSeeAll = jest.fn();
    const {rerender} = await render(<ShowGroups groups={groups} onSeeAll={onSeeAll} isLoading />);

    expect(screen.getByLabelText('Loading groups')).toBeTruthy();
    expect(screen.queryByText('Group 0')).toBeNull();

    await rerender(<ShowGroups groups={groups} onSeeAll={onSeeAll} isLoading={false} />);

    expect(screen.queryByLabelText('Loading groups')).toBeNull();
    expect(screen.getByText('Group 0')).toBeTruthy();
    expect(screen.getByText('Group 3')).toBeTruthy();
    expect(screen.queryByText('Group 4')).toBeNull();
  });
});