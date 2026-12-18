import { Pressable, StyleSheet, View } from 'react-native';

import type { PlanConSocios } from '@/domain/entities/Plan';
import { AppText } from '@/presentation/components/atoms/AppText';
import { colors, radii } from '@/presentation/theme/tokens';
import { duracionLegible, formatearMoneda } from '@/presentation/utils/formatters';

export interface PlanOptionProps {
  plan: PlanConSocios;
  seleccionado: boolean;
  onPress: () => void;
}

export function PlanOption({ plan, seleccionado, onPress }: PlanOptionProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: seleccionado }}
      accessibilityLabel={`${plan.nombre}, ${formatearMoneda(plan.precio, plan.moneda)}, ${duracionLegible(plan.duracionDias)}`}
      style={({ pressed }) => [
        styles.opcion,
        seleccionado && styles.seleccionada,
        pressed && styles.presionada,
      ]}
    >
      <View style={[styles.radio, seleccionado && styles.radioActivo]}>
        {seleccionado ? <View style={styles.radioPunto} /> : null}
      </View>
      <View style={styles.contenido}>
        <View style={styles.filaSuperior}>
          <View style={[styles.puntoColor, { backgroundColor: plan.color }]} />
          <AppText variant="bodyStrong" numberOfLines={1} style={styles.nombre}>
            {plan.nombre}
          </AppText>
          <AppText variant="price" color={plan.color} style={styles.precio}>
            {formatearMoneda(plan.precio, plan.moneda)}
          </AppText>
        </View>
        <AppText variant="small" color="textMuted">
          {duracionLegible(plan.duracionDias)} · {plan.sociosVigentes}{' '}
          {plan.sociosVigentes === 1 ? 'cliente activo' : 'clientes activos'}
        </AppText>
        {plan.descripcion ? (
          <AppText variant="small" color="textSubtle" numberOfLines={1}>
            {plan.descripcion}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  seleccionada: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceAlt,
  },
  presionada: {
    opacity: 0.86,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActivo: {
    borderColor: colors.accent,
  },
  radioPunto: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  contenido: {
    flex: 1,
    gap: 2,
  },
  filaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  puntoColor: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  nombre: {
    flex: 1,
  },
  precio: {
    fontSize: 26,
    lineHeight: 28,
  },
});
