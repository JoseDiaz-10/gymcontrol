import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/presentation/components/atoms/AppText';
import { Card } from '@/presentation/components/atoms/Card';
import { colors } from '@/presentation/theme/tokens';

export interface ValorStat {
  monto: string;
  moneda: string;
}

export interface StatCardProps {
  etiqueta: string;
  valor?: string;
  valores?: ValorStat[];
  icono: keyof typeof Ionicons.glyphMap;
  color?: string;
  pista?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function StatCard({
  etiqueta,
  valor,
  valores,
  icono,
  color = colors.accent,
  pista,
  onPress,
  style,
}: StatCardProps) {
  return (
    <Card onPress={onPress} padding={14} style={[styles.tarjeta, style]}>
      <View style={styles.filaSuperior}>
        <View style={[styles.icono, { backgroundColor: `${color}1F` }]}>
          <Ionicons name={icono} size={16} color={color} />
        </View>
        {onPress ? <Ionicons name="arrow-forward" size={14} color={colors.textSubtle} /> : null}
      </View>
      {valores ? (
        <View style={styles.valores}>
          {valores.map((item) => (
            <View key={item.moneda} style={styles.valorMoneda}>
              <AppText
                variant="heading"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                style={styles.monto}
              >
                {item.monto}
              </AppText>
              <AppText variant="caption" color="textMuted" style={styles.moneda}>
                {item.moneda}
              </AppText>
            </View>
          ))}
        </View>
      ) : (
        <AppText
          variant="stat"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
          style={styles.valor}
        >
          {valor}
        </AppText>
      )}
      <AppText variant="caption" color="textMuted" numberOfLines={1}>
        {etiqueta}
      </AppText>
      {pista ? (
        <AppText variant="small" color="textSubtle" numberOfLines={1}>
          {pista}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    gap: 2,
  },
  filaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  icono: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valor: {
    marginBottom: 1,
  },
  valores: {
    gap: 1,
    marginBottom: 2,
  },
  valorMoneda: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  monto: {
    flexShrink: 1,
  },
  moneda: {
    flexShrink: 0,
  },
});
