import {describe, expect, it, jest} from '@jest/globals';
import {act, render, screen} from '@testing-library/react-native';

import type {Dashboard} from '@/domain/models/dashboard';
import {loadDashBoardData} from '@/lib/api/dashboard';
import {DashboardScreen} from './dashboard';

jest.mock('expo-router', () => ({
  useRouter: () => ({push: jest.fn()}),
  router: {push: jest.fn()},
  Redirect: () => null,
}));

jest.mock('@/lib/session', () => ({
  useMe: () => ({isPending: false, data: {profileCompleted: true}}),
}));

jest.mock('@/lib/api/dashboard', () => ({loadDashBoardData: jest.fn()}));

describe('DashboardScreen', () => {
  it('replaces its name and group placeholders when dashboard data arrives', async () => {
    let resolveDashboard!: (value: Dashboard) => void;
    jest.mocked(loadDashBoardData).mockReturnValue(new Promise((resolve) => {
      resolveDashboard = resolve;
    }));

    await render(<DashboardScreen />);

    expect(screen.getByLabelText('Loading name')).toBeTruthy();
    expect(screen.getByLabelText('Loading groups')).toBeTruthy();
    expect(screen.queryByText('Aman')).toBeNull();

    await act(async () => {
      resolveDashboard({
        user: {id: 'user-1', displayName: 'Aman'},
        summary: {currency: 'INR', net: 0, owed: 0, owe: 0},
        groups: [{id: 'group-1', name: 'Friends', balance: 0, memberCount: 2}],
      });
    });

    expect(screen.queryByLabelText('Loading name')).toBeNull();
    expect(screen.queryByLabelText('Loading groups')).toBeNull();
    expect(screen.getByText('Aman')).toBeTruthy();
    expect(screen.getByText('Friends')).toBeTruthy();
  });
});