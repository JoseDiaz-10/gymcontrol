import { StyleSheet, View } from 'react-native';

import type { ClienteResumen } from '@/domain/entities/Cliente';
import { nombreCompleto } from '@/domain/entities/Cliente';
import type { FechaISO } from '@/domain/utils/fecha';
import { AppText } from '@/presentation/components/atoms/AppText';
import { Avatar } from '@/presentation/components/atoms/Avatar';
import { Badge } from '@/presentation/components/atoms/Badge';
import { Card } from '@/presentation/components/atoms/Card';
import { colors } from '@/presentation/theme/tokens';
import { estadoClienteUI } from '@/presentation/utils/estado';

export interface ClienteCardProps {
  cliente: ClienteResumen;
  hoy: FechaISO;
  onPress: () => void;
}

export function ClienteCard({ cliente, hoy, onPress }: ClienteCardProps) {
  const estado = estadoClienteUI(cliente, hoy);
  const colorPlan = cliente.membresiaVigente?.planColor ?? colors.textSubtle;

  return (
    <Card
      onPress={onPress}
      padding={14}
      etiquetaAccesible={`Ver perfil de ${nombreCompleto(cliente)}`}
    >
      <View style={styles.fila}>
        <Avatar nombre={cliente.nombre} apellidos={cliente.apellidos} tamano={46} />
        <View style={styles.info}>
          <View style={styles.filaSuperior}>
            <AppText variant="bodyStrong" numberOfLines={1} style={styles.nombre}>
              {nombreCompleto(cliente)}
            </AppText>
            <Badge etiqueta={estado.etiqueta} tono={estado.tono} />
          </View>
          <View style={styles.detalleFila}>
            <View style={[styles.punto, { backgroundColor: colorPlan }]} />
            <AppText
              variant="small"
              color={cliente.membresiaVigente ? 'textMuted' : 'danger'}
              numberOfLines={1}
              style={styles.detalle}
            >
              {estado.detalle}
            </AppText>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  filaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nombre: {
    flex: 1,
  },
  detalleFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 1,
  },
  punto: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  detalle: {
    flex: 1,
  },
});
