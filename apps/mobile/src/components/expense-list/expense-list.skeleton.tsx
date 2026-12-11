import { useMemo } from 'react';
import { View } from 'react-native';

import { StyleSkeleton } from '@/components/skeleton/style-skeleton';
import { useTheme } from '@/hooks/use-theme';
import { createStyles } from './expense-list.styles';
import { skeletonStyles } from './expense-list.skeleton.styles';

export function ExpenseListSkeleton() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.list} accessible accessibilityLabel="Loading expenses" accessibilityState={{busy: true}}>
      {Array.from({length: 3}, (_, index) => (
        <View key={index} style={styles.card}>
          <StyleSkeleton style={styles.icon} />
          <View style={styles.info}>
            <StyleSkeleton style={[styles.title, skeletonStyles.title]} />
            <StyleSkeleton style={[styles.subtitle, skeletonStyles.subtitle]} />
          </View>
          <View style={styles.amountWrap}>
            <StyleSkeleton style={[styles.relationLabel, skeletonStyles.relation]} />
            <StyleSkeleton style={[styles.amount, skeletonStyles.amount]} />
          </View>
        </View>
      ))}
    </View>
  );
}