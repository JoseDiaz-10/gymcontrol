import { Pressable, StyleSheet, View } from 'react-native';

import type { AsistenciaDetalle } from '@/domain/entities/Asistencia';
import { AppText } from '@/presentation/components/atoms/AppText';
import { Avatar } from '@/presentation/components/atoms/Avatar';
import { Badge } from '@/presentation/components/atoms/Badge';
import { formatearHora } from '@/presentation/utils/formatters';

export interface AsistenciaRowProps {
  asistencia: AsistenciaDetalle;
  onPress?: () => void;
}

export function AsistenciaRow({ asistencia, onPress }: AsistenciaRowProps) {
  const enGimnasio = asistencia.fechaHoraSalida === null;

  const contenido = (
    <View style={styles.fila}>
      <Avatar
        nombre={asistencia.clienteNombre}
        apellidos={asistencia.clienteApellidos}
        tamano={38}
      />
      <View style={styles.info}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {asistencia.clienteNombre} {asistencia.clienteApellidos}
        </AppText>
        <View style={styles.planFila}>
          {asistencia.planColor ? (
            <View style={[styles.punto, { backgroundColor: asistencia.planColor }]} />
          ) : null}
          <AppText variant="small" color="textMuted" numberOfLines={1}>
            {asistencia.planNombre ?? 'Sin plan'}
          </AppText>
        </View>
      </View>
      <View style={styles.horas}>
        {enGimnasio ? (
          <>
            <Badge etiqueta="Dentro" tono="accent" punto />
            <AppText variant="small" color="textMuted">
              {formatearHora(asistencia.fechaHoraEntrada)}
            </AppText>
          </>
        ) : (
          <AppText variant="small" color="textMuted">
            {formatearHora(asistencia.fechaHoraEntrada)} –{' '}
            {formatearHora(asistencia.fechaHoraSalida as string)}
          </AppText>
        )}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Ver perfil de ${asistencia.clienteNombre} ${asistencia.clienteApellidos}`}
        style={({ pressed }) => [styles.presionable, pressed && styles.presionado]}
      >
        {contenido}
      </Pressable>
    );
  }

  return contenido;
}

const styles = StyleSheet.create({
  presionable: {
    borderRadius: 12,
  },
  presionado: {
    opacity: 0.75,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  info: {
    flex: 1,
    gap: 1,
  },
  planFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  punto: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  horas: {
    alignItems: 'flex-end',
    gap: 3,
  },
});
