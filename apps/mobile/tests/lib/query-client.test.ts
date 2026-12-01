import { describe, expect, it } from '@jest/globals';

import { queryClient } from '@/lib/query-client';

describe('queryClient', () => {
  it('uses a 30s stale time and retries queries twice', () => {
    expect(queryClient.getDefaultOptions().queries).toEqual({ staleTime: 30_000, retry: 2 });
  });
});
