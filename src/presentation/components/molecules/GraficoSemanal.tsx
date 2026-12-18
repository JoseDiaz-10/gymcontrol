import { StyleSheet, View } from 'react-native';

import type { DiaAsistencia } from '@/application/dashboard/ObtenerResumenDashboard';
import type { FechaISO } from '@/domain/utils/fecha';
import { AppText } from '@/presentation/components/atoms/AppText';
import { colors, fonts } from '@/presentation/theme/tokens';
import { inicialDiaSemana } from '@/presentation/utils/formatters';

export interface GraficoSemanalProps {
  datos: DiaAsistencia[];
  hoy: FechaISO;
}

const ALTURA_MAXIMA = 56;

export function GraficoSemanal({ datos, hoy }: GraficoSemanalProps) {
  const maximo = Math.max(...datos.map((dia) => dia.total), 1);

  return (
    <View style={styles.contenedor} accessibilityLabel="Asistencias de los últimos siete días">
      {datos.map((dia) => {
        const esHoy = dia.fecha === hoy;
        const altura = Math.max(4, Math.round((dia.total / maximo) * ALTURA_MAXIMA));
        return (
          <View key={dia.fecha} style={styles.columna}>
            <AppText
              style={[
                styles.total,
                { color: esHoy ? colors.accent : colors.textSubtle },
              ]}
            >
              {dia.total}
            </AppText>
            <View
              style={[
                styles.barra,
                {
                  height: altura,
                  backgroundColor: esHoy ? colors.accent : colors.borderStrong,
                },
              ]}
            />
            <AppText
              style={[
                styles.dia,
                { color: esHoy ? colors.accent : colors.textSubtle },
              ]}
            >
              {inicialDiaSemana(dia.fecha)}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  columna: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    width: 18,
  },
  total: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    lineHeight: 12,
  },
  barra: {
    width: 10,
    borderRadius: 3,
  },
  dia: {
    fontFamily: fonts.bold,
    fontSize: 10,
    lineHeight: 12,
  },
});
