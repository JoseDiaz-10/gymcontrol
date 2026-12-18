import { Ionicons } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors } from '@/presentation/theme/tokens';

export interface IconButtonProps {
  icono: keyof typeof Ionicons.glyphMap;
  etiquetaAccesible: string;
  onPress?: () => void;
  tamano?: number;
  tamanoIcono?: number;
  fondo?: string;
  color?: string;
  borde?: string;
  deshabilitado?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icono,
  etiquetaAccesible,
  onPress,
  tamano = 40,
  tamanoIcono = 20,
  fondo = colors.surfaceAlt,
  color = colors.text,
  borde = colors.border,
  deshabilitado,
  style,
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={etiquetaAccesible}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        {
          width: tamano,
          height: tamano,
          borderRadius: tamano * 0.34,
          backgroundColor: fondo,
          borderColor: borde,
        },
        pressed && !deshabilitado && styles.presionado,
        deshabilitado && styles.bloqueado,
        style,
      ]}
    >
      <Ionicons name={icono} size={tamanoIcono} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  presionado: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  bloqueado: {
    opacity: 0.45,
  },
});
