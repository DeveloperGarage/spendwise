import { useMemo } from 'react';
import { Text, View } from 'react-native';

import { StyleSkeleton } from '@/components/skeleton/style-skeleton';
import { useTheme } from '@/hooks/use-theme';
import { createStyles } from './summary-list.styles';
import { skeletonStyles } from './summary-list.skeleton.styles';

export function SummaryListSkeleton() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.wrap} accessible accessibilityLabel="Loading summary" accessibilityState={{busy: true}}>
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total spent</Text>
        <StyleSkeleton style={[styles.totalValue, skeletonStyles.total]} />
      </View>
      {['By member', 'By category'].map((title) => (
        <View key={title} style={styles.section}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {Array.from({length: 2}, (_, index) => (
            <View key={index} style={styles.row}>
              <StyleSkeleton style={[styles.rowName, skeletonStyles.name]} />
              <StyleSkeleton style={[styles.rowAmount, skeletonStyles.amount]} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}