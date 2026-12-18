import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/presentation/components/atoms/AppText';
import { colors, fonts, radii } from '@/presentation/theme/tokens';

export type TonoBanner = 'success' | 'warning' | 'danger' | 'info';

export interface BannerProps {
  mensaje: string;
  tono?: TonoBanner;
  onCerrar?: () => void;
  style?: StyleProp<ViewStyle>;
}

const PALETAS: Record<TonoBanner, { fondo: string; borde: string; texto: string; icono: string }> = {
  success: {
    fondo: colors.accentSoft,
    borde: 'rgba(212, 255, 63, 0.35)',
    texto: colors.accent,
    icono: 'checkmark-circle',
  },
  warning: {
    fondo: colors.warningSoft,
    borde: 'rgba(255, 176, 32, 0.35)',
    texto: colors.warning,
    icono: 'warning-outline',
  },
  danger: {
    fondo: colors.dangerSoft,
    borde: 'rgba(255, 92, 92, 0.35)',
    texto: colors.danger,
    icono: 'alert-circle',
  },
  info: {
    fondo: colors.infoSoft,
    borde: 'rgba(79, 209, 197, 0.35)',
    texto: colors.info,
    icono: 'information-circle-outline',
  },
};

export function Banner({ mensaje, tono = 'info', onCerrar, style }: BannerProps) {
  const paleta = PALETAS[tono];
  return (
    <View
      style={[
        styles.base,
        { backgroundColor: paleta.fondo, borderColor: paleta.borde },
        style,
      ]}
      accessibilityRole="alert"
    >
      <Ionicons name={paleta.icono as keyof typeof Ionicons.glyphMap} size={18} color={paleta.texto} />
      <AppText style={[styles.texto, { color: paleta.texto }]}>{mensaje}</AppText>
      {onCerrar ? (
        <Pressable onPress={onCerrar} hitSlop={10} accessibilityRole="button" accessibilityLabel="Cerrar aviso">
          <Ionicons name="close" size={16} color={paleta.texto} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  texto: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    lineHeight: 18,
  },
});
