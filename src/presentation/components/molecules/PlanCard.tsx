import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { PlanConSocios } from '@/domain/entities/Plan';
import { AppText } from '@/presentation/components/atoms/AppText';
import { Badge } from '@/presentation/components/atoms/Badge';
import { Card } from '@/presentation/components/atoms/Card';
import { colors } from '@/presentation/theme/tokens';
import { duracionLegible, formatearMoneda } from '@/presentation/utils/formatters';

export interface PlanCardProps {
  plan: PlanConSocios;
  onPress?: () => void;
}

export function PlanCard({ plan, onPress }: PlanCardProps) {
  return (
    <Card
      acento={plan.color}
      onPress={onPress}
      etiquetaAccesible={`Editar plan ${plan.nombre}`}
      style={!plan.activo && styles.inactivo}
    >
      <View style={styles.encabezado}>
        <View style={styles.columnaTitulo}>
          <View style={styles.tituloFila}>
            <AppText variant="heading" numberOfLines={1} style={styles.titulo}>
              {plan.nombre}
            </AppText>
            {!plan.activo ? <Badge etiqueta="Inactivo" tono="neutral" /> : null}
          </View>
          {plan.descripcion ? (
            <AppText variant="small" color="textMuted" numberOfLines={2} style={styles.descripcion}>
              {plan.descripcion}
            </AppText>
          ) : null}
        </View>
        <Ionicons name="create-outline" size={18} color={colors.textSubtle} />
      </View>

      <View style={styles.pie}>
        <View style={styles.precioFila}>
          <AppText variant="price" color={plan.color}>
            {formatearMoneda(plan.precio, plan.moneda)}
          </AppText>
          <AppText variant="small" color="textMuted">
            / {duracionLegible(plan.duracionDias)}
          </AppText>
        </View>
        <View style={styles.socios}>
          <Ionicons name="people-outline" size={14} color={colors.textMuted} />
          <AppText variant="small" color="textMuted">
            {plan.sociosVigentes} {plan.sociosVigentes === 1 ? 'cliente activo' : 'clientes activos'}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  inactivo: {
    opacity: 0.68,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  columnaTitulo: {
    flex: 1,
    gap: 3,
  },
  tituloFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titulo: {
    flexShrink: 1,
  },
  descripcion: {
    lineHeight: 17,
  },
  pie: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 14,
  },
  precioFila: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  socios: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingBottom: 4,
  },
});
