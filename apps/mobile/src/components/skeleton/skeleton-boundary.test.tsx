import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react-native';
import {Text} from 'react-native';

import {SkeletonBoundary, useSkeletonLoading} from './skeleton-boundary';

function LoadingState({label}: Readonly<{label: string}>) {
  const isLoading = useSkeletonLoading();
  return <Text>{`${label}: ${isLoading ? 'loading' : 'ready'}`}</Text>;
}

describe('SkeletonBoundary', () => {
  it('defaults to ready outside a boundary', async () => {
    await render(<LoadingState label="outside" />);

    expect(screen.getByText('outside: ready')).toBeTruthy();
  });

  it('updates descendants when loading changes', async () => {
    const {rerender} = await render(
      <SkeletonBoundary isLoading>
        <LoadingState label="content" />
      </SkeletonBoundary>,
    );

    expect(screen.getByText('content: loading')).toBeTruthy();

    await rerender(
      <SkeletonBoundary isLoading={false}>
        <LoadingState label="content" />
      </SkeletonBoundary>,
    );

    expect(screen.getByText('content: ready')).toBeTruthy();
  });

  it('uses the nearest boundary for nested content', async () => {
    await render(
      <SkeletonBoundary isLoading>
        <LoadingState label="outer" />
        <SkeletonBoundary isLoading={false}>
          <LoadingState label="inner" />
        </SkeletonBoundary>
      </SkeletonBoundary>,
    );

    expect(screen.getByText('outer: loading')).toBeTruthy();
    expect(screen.getByText('inner: ready')).toBeTruthy();
  });
});