import { StyleSheet, View } from 'react-native';

import { colors, radii } from '@/presentation/theme/tokens';

export interface ProgressBarProps {
  valor: number;
  color?: string;
  altura?: number;
  fondo?: string;
}

export function ProgressBar({
  valor,
  color = colors.accent,
  altura = 6,
  fondo = colors.surfaceHigh,
}: ProgressBarProps) {
  const porcentaje = Math.min(1, Math.max(0, valor));
  return (
    <View style={[styles.pista, { height: altura, backgroundColor: fondo, borderRadius: altura }]}>
      <View
        style={{
          width: `${porcentaje * 100}%`,
          height: '100%',
          backgroundColor: color,
          borderRadius: altura,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pista: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: radii.pill,
  },
});
