import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/presentation/components/atoms/AppText';

export interface SectionHeaderProps {
  titulo: string;
  accion?: { etiqueta: string; onPress: () => void };
  style?: StyleProp<ViewStyle>;
}

export function SectionHeader({ titulo, accion, style }: SectionHeaderProps) {
  return (
    <View style={[styles.fila, style]}>
      <AppText variant="caption" color="textMuted">
        {titulo}
      </AppText>
      {accion ? (
        <Pressable
          onPress={accion.onPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={accion.etiqueta}
        >
          <AppText variant="label" color="accent">
            {accion.etiqueta}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
});
