import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radii, spacing } from '@/presentation/theme/tokens';

export interface CardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  acento?: string;
  onPress?: () => void;
  padding?: number;
  etiquetaAccesible?: string;
}

export function Card({
  children,
  style,
  acento,
  onPress,
  padding = spacing.lg,
  etiquetaAccesible,
}: CardProps) {
  const contenido = (
    <>
      {acento ? <View style={[styles.acento, { backgroundColor: acento }]} /> : null}
      {children}
    </>
  );
  const relleno = { padding, paddingLeft: acento ? padding + 6 : padding };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={etiquetaAccesible}
        style={({ pressed }) => [
          styles.tarjeta,
          relleno,
          pressed && styles.presionada,
          style,
        ]}
      >
        {contenido}
      </Pressable>
    );
  }

  return <View style={[styles.tarjeta, relleno, style]}>{contenido}</View>;
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  acento: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  presionada: {
    opacity: 0.85,
    transform: [{ scale: 0.995 }],
  },
});
