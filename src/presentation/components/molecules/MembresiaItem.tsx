import { StyleSheet, View } from 'react-native';

import type { MembresiaDetalle } from '@/domain/entities/Membresia';
import type { FechaISO } from '@/domain/utils/fecha';
import { AppText } from '@/presentation/components/atoms/AppText';
import { Badge } from '@/presentation/components/atoms/Badge';
import { estadoMembresiaUI } from '@/presentation/utils/estado';
import { formatearFechaCorta, formatearMoneda } from '@/presentation/utils/formatters';

export interface MembresiaItemProps {
  membresia: MembresiaDetalle;
  hoy: FechaISO;
}

export function MembresiaItem({ membresia, hoy }: MembresiaItemProps) {
  const estado = estadoMembresiaUI(membresia, hoy);
  return (
    <View style={styles.fila}>
      <View style={[styles.marca, { backgroundColor: membresia.planColor }]} />
      <View style={styles.info}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {membresia.planNombre}
        </AppText>
        <AppText variant="small" color="textMuted" numberOfLines={1}>
          {formatearFechaCorta(membresia.fechaInicio)} – {formatearFechaCorta(membresia.fechaFin)} ·{' '}
          {formatearMoneda(membresia.precioPagado, membresia.planMoneda)}
        </AppText>
      </View>
      <Badge etiqueta={estado.texto} tono={estado.tono} />
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  marca: {
    width: 4,
    height: 32,
    borderRadius: 2,
  },
  info: {
    flex: 1,
    gap: 1,
  },
});
