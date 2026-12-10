import {StyleSheet} from "react-native";

import {Radius, Typography} from "@/constants/theme";

export const createStyles = () =>
  StyleSheet.create({
    name: {
      width: '70%',
      height: Typography.bodyStrong.lineHeight,
      borderRadius: Radius.sm,
    },
    members: {
      width: '45%',
      height: Typography.caption.lineHeight,
      borderRadius: Radius.sm,
    },
    amount: {
      width: 60,
      height: Typography.bodyStrong.lineHeight,
      borderRadius: Radius.sm,
    },
  });