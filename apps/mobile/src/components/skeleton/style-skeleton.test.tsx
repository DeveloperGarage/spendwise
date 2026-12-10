import {beforeEach, describe, expect, it, jest} from '@jest/globals';
import {render, screen} from '@testing-library/react-native';
import {Dimensions} from 'react-native';

import {Colors} from '@/constants/theme';
import {useTheme} from '@/hooks/use-theme';
import {StyleSkeleton} from './style-skeleton';

jest.mock('@/hooks/use-theme', () => ({useTheme: jest.fn()}));

describe('StyleSkeleton', () => {
  beforeEach(() => {
    jest.mocked(useTheme).mockReturnValue(Colors.light);
  });

  it('uses the size and shape of a view style', async () => {
    await render(<StyleSkeleton testID="skeleton" style={{width: 44, height: 44, borderRadius: 22}} />);

    expect(screen.getByTestId('skeleton')).toHaveStyle({width: 44, height: 44, borderRadius: 22});
  });

  it('uses text line height and a fallback width, including style overrides', async () => {
    await render(<StyleSkeleton testID="skeleton" style={[{fontSize: 22, lineHeight: 28}, {width: '70%'}]} />);

    expect(screen.getByTestId('skeleton')).toHaveStyle({width: '70%', height: 28 * Dimensions.get('window').fontScale});
  });

  it('defaults the width when text has none', async () => {
    await render(<StyleSkeleton testID="skeleton" style={{fontSize: 22, lineHeight: 28}} />);

    expect(screen.getByTestId('skeleton')).toHaveStyle({width: 120, height: 28 * Dimensions.get('window').fontScale});
  });

  it('uses the final text color with low opacity', async () => {
    await render(<StyleSkeleton testID="skeleton" style={[{color: 'red'}, {color: '#123456'}]} />);

    expect(screen.getByTestId('skeleton')).toHaveStyle({backgroundColor: '#123456', opacity: 0.16});
  });

  it.each([Colors.light, Colors.dark])('uses the theme neutral when no text color is supplied', async (theme) => {
    jest.mocked(useTheme).mockReturnValue(theme);
    await render(<StyleSkeleton testID="skeleton" style={{width: 44, height: 44}} />);

    expect(screen.getByTestId('skeleton')).toHaveStyle({backgroundColor: theme.backgroundSelected, opacity: 1});
  });
});