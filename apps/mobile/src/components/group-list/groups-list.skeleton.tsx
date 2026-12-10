import {useMemo} from "react";
import {View} from "react-native";

import {StyleSkeleton} from "@/components/skeleton/style-skeleton";
import {useTheme} from "@/hooks/use-theme";
import {createStyles as createGroupStyles} from "./gropus-list.styles";
import {createStyles as createSkeletonStyles} from "./groups-list.skeleton.styles";

export function GroupsListSkeleton() {
  const theme = useTheme();
  const styles = useMemo(() => createGroupStyles(theme), [theme]);
  const skeletonStyles = useMemo(() => createSkeletonStyles(), []);

  return (
    <View style={styles.groupList} accessible accessibilityLabel="Loading groups" accessibilityState={{busy: true}}>
      {Array.from({length: 3}, (_, index) => (
        <View key={index} style={styles.groupCard}>
          <StyleSkeleton style={styles.groupAvatar} />
          <View style={styles.groupInfo}>
            <StyleSkeleton style={skeletonStyles.name} />
            <StyleSkeleton style={skeletonStyles.members} />
          </View>
          <StyleSkeleton style={skeletonStyles.amount} />
        </View>
      ))}
    </View>
  );
}