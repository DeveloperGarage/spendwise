import {describe, expect, it, jest} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react-native';
import {Dimensions} from 'react-native';

import {SkeletonBoundary} from '@/components/skeleton/skeleton-boundary';
import {DataText} from './data-text';

describe('DataText', () => {
  it('renders normal text and forwards its props outside a boundary', async () => {
    const onPress = jest.fn();
    await render(<DataText onPress={onPress} numberOfLines={1}>Aman</DataText>);

    const text = screen.getByText('Aman');
    expect(text.props.numberOfLines).toBe(1);
    await fireEvent.press(text);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows an accessible, styled skeleton until loading finishes', async () => {
    const onPress = jest.fn();
    const text = (
      <DataText
        style={{lineHeight: 28, width: 100}}
        testID="name"
        loadingAccessibilityLabel="Loading name"
        onPress={onPress}>
        Aman
      </DataText>
    );
    const {rerender} = await render(<SkeletonBoundary isLoading>{text}</SkeletonBoundary>);

    expect(screen.queryByText('Aman')).toBeNull();
    expect(screen.getByLabelText('Loading name').props.accessibilityState).toEqual({busy: true});
    expect(screen.getByTestId('name')).toHaveStyle({
      width: 100,
      height: 28 * Dimensions.get('window').fontScale,
    });
    expect(screen.getByTestId('name').props.onPress).toBeUndefined();

    await rerender(<SkeletonBoundary isLoading={false}>{text}</SkeletonBoundary>);

    expect(screen.queryByLabelText('Loading name')).toBeNull();
    expect(screen.getByText('Aman')).toBeTruthy();
    await fireEvent.press(screen.getByText('Aman'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});