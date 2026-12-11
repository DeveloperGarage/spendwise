import { useMemo } from 'react';
import { View } from 'react-native';

import { StyleSkeleton } from '@/components/skeleton/style-skeleton';
import { useTheme } from '@/hooks/use-theme';
import { createStyles } from './activity-list.styles';
import { skeletonStyles } from './activity-list.skeleton.styles';

export function ActivityListSkeleton() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.list} accessible accessibilityLabel="Loading activity" accessibilityState={{busy: true}}>
      {Array.from({length: 3}, (_, index) => (
        <View key={index} style={styles.card}>
          <StyleSkeleton style={[styles.title, skeletonStyles.title]} />
          <StyleSkeleton style={[styles.at, skeletonStyles.at]} />
        </View>
      ))}
    </View>
  );
}