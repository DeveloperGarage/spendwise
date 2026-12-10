import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react-native';
import {Dimensions} from 'react-native';

import {StyleSkeleton} from './style-skeleton';

describe('StyleSkeleton', () => {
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
});