import { useMemo } from 'react';
import { View } from 'react-native';

import { StyleSkeleton } from '@/components/skeleton/style-skeleton';
import { useTheme } from '@/hooks/use-theme';
import { createStyles } from './balance-list.styles';
import { skeletonStyles } from './balance-list.skeleton.styles';

export function BalanceListSkeleton() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.list} accessible accessibilityLabel="Loading balances" accessibilityState={{busy: true}}>
      {Array.from({length: 3}, (_, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.nameBlock}>
            <StyleSkeleton style={[styles.name, skeletonStyles.name]} />
            <StyleSkeleton style={[styles.status, skeletonStyles.status]} />
          </View>
          <StyleSkeleton style={[styles.amount, skeletonStyles.amount]} />
        </View>
      ))}
    </View>
  );
}