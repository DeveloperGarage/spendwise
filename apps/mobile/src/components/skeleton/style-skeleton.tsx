import {StyleSheet, useWindowDimensions, View, type StyleProp, type TextStyle, type ViewProps} from 'react-native';

import {Radius, Typography} from '@/constants/theme';
import {useTheme} from '@/hooks/use-theme';

type StyleSkeletonProps = Pick<ViewProps, 'accessible' | 'accessibilityLabel' | 'accessibilityState' | 'testID'> & {
  style?: StyleProp<TextStyle>;
};

export function StyleSkeleton({style, ...viewProps}: Readonly<StyleSkeletonProps>) {
  const theme = useTheme();
  const {fontScale} = useWindowDimensions();
  const source = StyleSheet.flatten(style) ?? {};
  const textHeight = source.lineHeight ?? source.fontSize;

  return (
    <View
      {...viewProps}
      style={{
        width: source.width ?? 120,
        height: source.height ?? (textHeight ? textHeight * fontScale : Typography.body.lineHeight),
        minWidth: source.minWidth,
        maxWidth: source.maxWidth ?? '100%',
        minHeight: source.minHeight,
        maxHeight: source.maxHeight,
        borderRadius: source.borderRadius ?? Radius.sm,
        alignSelf: source.alignSelf,
        margin: source.margin,
        marginHorizontal: source.marginHorizontal,
        marginVertical: source.marginVertical,
        marginTop: source.marginTop,
        marginRight: source.marginRight,
        marginBottom: source.marginBottom,
        marginLeft: source.marginLeft,
        marginStart: source.marginStart,
        marginEnd: source.marginEnd,
        backgroundColor: source.color ?? theme.backgroundSelected,
        opacity: source.color == null ? 1 : 0.16,
      }}
    />
  );
}