import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ApiError, getMe } from '@/lib/api/clients';
import { useMe } from '@/lib/session';

jest.mock('@/lib/api/clients', () => ({
  ...jest.requireActual<typeof import('@/lib/api/clients')>('@/lib/api/clients'),
  getMe: jest.fn(),
}));

const getMeMock = getMe as jest.MockedFunction<typeof getMe>;

const renderUseMe = async () => {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = await renderHook(() => useMe(), { wrapper });
  return result;
};

describe('useMe', () => {
  beforeEach(() => {
    getMeMock.mockReset();
  });

  it('returns the signed-in user', async () => {
    const me = { id: 'u1', displayName: 'Aman', email: 'a@x.com', profileCompleted: true };
    getMeMock.mockResolvedValue(me);

    const result = await renderUseMe();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(me);
  });

  it('returns null when the user is not signed in (401)', async () => {
    getMeMock.mockRejectedValue(new ApiError(401, 'unauthorized'));

    const result = await renderUseMe();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeNull();
  });

  it('returns null when the network request fails', async () => {
    getMeMock.mockRejectedValue(new TypeError('Network request failed'));

    const result = await renderUseMe();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeNull();
  });

  it('surfaces other API errors', async () => {
    const error = new ApiError(500);
    getMeMock.mockRejectedValue(error);

    const result = await renderUseMe();

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBe(error);
  });
});
