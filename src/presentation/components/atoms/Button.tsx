import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, fonts, radii } from '@/presentation/theme/tokens';
import { AppText } from './AppText';

export type VarianteBoton = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
export type TamanoBoton = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  titulo: string;
  onPress?: () => void;
  variante?: VarianteBoton;
  tamano?: TamanoBoton;
  icono?: keyof typeof Ionicons.glyphMap;
  iconoDerecha?: boolean;
  anchoCompleto?: boolean;
  deshabilitado?: boolean;
  cargando?: boolean;
  style?: StyleProp<ViewStyle>;
}

const ALTURAS: Record<TamanoBoton, number> = { sm: 38, md: 48, lg: 54 };
const TAMANO_TEXTO: Record<TamanoBoton, number> = { sm: 13, md: 14, lg: 15 };
const PADDING_HORIZONTAL: Record<TamanoBoton, number> = { sm: 14, md: 18, lg: 22 };

const PALETAS: Record<VarianteBoton, { fondo: string; texto: string; borde: string }> = {
  primary: { fondo: colors.accent, texto: colors.accentText, borde: colors.accent },
  secondary: { fondo: colors.surfaceHigh, texto: colors.text, borde: colors.borderStrong },
  ghost: { fondo: 'transparent', texto: colors.accent, borde: 'transparent' },
  danger: { fondo: colors.dangerSoft, texto: colors.danger, borde: 'rgba(255, 92, 92, 0.35)' },
  outline: { fondo: 'transparent', texto: colors.accent, borde: colors.accent },
};

export function Button({
  titulo,
  onPress,
  variante = 'primary',
  tamano = 'md',
  icono,
  iconoDerecha,
  anchoCompleto,
  deshabilitado,
  cargando,
  style,
}: ButtonProps) {
  const paleta = PALETAS[variante];
  const bloqueado = Boolean(deshabilitado || cargando);
  const tamanoIcono = tamano === 'sm' ? 16 : 18;

  return (
    <Pressable
      onPress={onPress}
      disabled={bloqueado}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: bloqueado }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: paleta.fondo,
          borderColor: paleta.borde,
          minHeight: ALTURAS[tamano],
          paddingHorizontal: PADDING_HORIZONTAL[tamano],
        },
        anchoCompleto && styles.anchoCompleto,
        pressed && !bloqueado && styles.presionado,
        bloqueado && styles.bloqueado,
        style,
      ]}
    >
      {cargando ? (
        <ActivityIndicator size="small" color={paleta.texto} />
      ) : (
        <>
          {icono && !iconoDerecha ? (
            <Ionicons name={icono} size={tamanoIcono} color={paleta.texto} />
          ) : null}
          <AppText
            color={paleta.texto}
            numberOfLines={1}
            style={{ fontFamily: fonts.bold, fontSize: TAMANO_TEXTO[tamano], letterSpacing: 0.2 }}
          >
            {titulo}
          </AppText>
          {icono && iconoDerecha ? (
            <Ionicons name={icono} size={tamanoIcono} color={paleta.texto} />
          ) : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  anchoCompleto: {
    alignSelf: 'stretch',
  },
  presionado: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
  bloqueado: {
    opacity: 0.45,
  },
});
