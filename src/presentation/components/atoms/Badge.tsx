import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { TonoBadge } from '@/presentation/utils/estado';
import { colors, fonts, radii } from '@/presentation/theme/tokens';
import { AppText } from './AppText';

export interface BadgeProps {
  etiqueta: string;
  tono?: TonoBadge;
  punto?: boolean;
  icono?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}

const TONOS: Record<TonoBadge, { fondo: string; texto: string }> = {
  success: { fondo: colors.accentSoft, texto: colors.accent },
  warning: { fondo: colors.warningSoft, texto: colors.warning },
  danger: { fondo: colors.dangerSoft, texto: colors.danger },
  neutral: { fondo: colors.surfaceHigh, texto: colors.textMuted },
  info: { fondo: colors.infoSoft, texto: colors.info },
  accent: { fondo: colors.accent, texto: colors.accentText },
  violet: { fondo: colors.violetSoft, texto: colors.violet },
};

export function Badge({ etiqueta, tono = 'neutral', punto, icono, style }: BadgeProps) {
  const paleta = TONOS[tono];
  return (
    <View style={[styles.base, { backgroundColor: paleta.fondo }, style]}>
      {punto ? <View style={[styles.punto, { backgroundColor: paleta.texto }]} /> : null}
      {icono ? <Ionicons name={icono} size={11} color={paleta.texto} /> : null}
      <AppText
        style={{
          fontFamily: fonts.bold,
          fontSize: 10,
          lineHeight: 13,
          letterSpacing: 0.7,
          textTransform: 'uppercase',
          color: paleta.texto,
        }}
      >
        {etiqueta}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  punto: {
    width: 5,
    height: 5,
    borderRadius: radii.pill,
  },
});
