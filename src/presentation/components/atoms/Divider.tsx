import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/presentation/theme/tokens';

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.linea, style]} />;
}

const styles = StyleSheet.create({
  linea: {
    height: 1,
    backgroundColor: colors.border,
  },
});
