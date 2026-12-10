import {forwardRef, type ComponentRef} from 'react';
import {Text, type TextProps} from 'react-native';

import {useSkeletonLoading} from '@/components/skeleton/skeleton-boundary';
import {StyleSkeleton} from '@/components/skeleton/style-skeleton';

export type DataTextProps = TextProps & {
  loadingAccessibilityLabel?: string;
};

export const DataText = forwardRef<ComponentRef<typeof Text>, DataTextProps>(
  function DataText({style, children, loadingAccessibilityLabel = 'Loading', ...textProps}, ref) {
    const isLoading = useSkeletonLoading();

    if (isLoading) {
      return (
        <StyleSkeleton
          style={style}
          testID={textProps.testID}
          accessible={textProps.accessible ?? true}
          accessibilityLabel={loadingAccessibilityLabel}
          accessibilityState={{busy: true}}
        />
      );
    }

    return <Text {...textProps} ref={ref} style={style}>{children}</Text>;
  },
);