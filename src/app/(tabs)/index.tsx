import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { VencimientoDetalle } from '@/domain/entities/Membresia';
import { diferenciaDias, hoyISO } from '@/domain/utils/fecha';
import { AppText } from '@/presentation/components/atoms/AppText';
import { Avatar } from '@/presentation/components/atoms/Avatar';
import { Badge } from '@/presentation/components/atoms/Badge';
import { Button } from '@/presentation/components/atoms/Button';
import { Card } from '@/presentation/components/atoms/Card';
import { Divider } from '@/presentation/components/atoms/Divider';
import { AsistenciaRow } from '@/presentation/components/molecules/AsistenciaRow';
import { ErrorState } from '@/presentation/components/molecules/ErrorState';
import { GraficoSemanal } from '@/presentation/components/molecules/GraficoSemanal';
import { LoadingState } from '@/presentation/components/molecules/LoadingState';
import { SectionHeader } from '@/presentation/components/molecules/SectionHeader';
import { StatCard } from '@/presentation/components/molecules/StatCard';
import { Screen } from '@/presentation/components/templates/Screen';
import { useDashboard } from '@/presentation/hooks/useDashboard';
import { colors } from '@/presentation/theme/tokens';
import {
  capitalizar,
  formatearFechaCorta,
  formatearFechaLarga,
  formatearMoneda,
  saludoSegunHora,
} from '@/presentation/utils/formatters';

export default function DashboardScreen() {
  const router = useRouter();
  const { datos, cargando, error, recargar } = useDashboard();
  const hoy = hoyISO();
  const ahora = new Date();

  if (!datos && cargando) {
    return (
      <Screen edges={['top']}>
        <LoadingState mensaje="Preparando el panel..." />
      </Screen>
    );
  }

  if (!datos && error) {
    return (
      <Screen edges={['top']}>
        <ErrorState mensaje={error} onReintentar={recargar} />
      </Screen>
    );
  }

  if (!datos) return null;

  const diferenciaAsistencias = datos.asistenciasHoy - datos.asistenciasAyer;
  const sube = diferenciaAsistencias >= 0;

  return (
    <Screen edges={['top']} contentContainerStyle={styles.contenido}>
      <View style={styles.encabezado}>
        <View style={styles.encabezadoTexto}>
          <AppText variant="caption" color="accent">
            GymControl
          </AppText>
          <AppText variant="display" numberOfLines={1} adjustsFontSizeToFit>
            {saludoSegunHora(ahora)}
          </AppText>
          <AppText variant="small" color="textMuted">
            {capitalizar(formatearFechaLarga(hoy))}
          </AppText>
        </View>
        <View style={styles.marca}>
          <Ionicons name="barbell" size={24} color={colors.accentText} />
        </View>
      </View>

      <Card padding={18}>
        <View style={styles.heroFila}>
          <View style={styles.heroInfo}>
            <AppText variant="caption" color="textMuted">
              Asistencias hoy
            </AppText>
            <AppText variant="display" style={styles.heroNumero}>
              {datos.asistenciasHoy}
            </AppText>
            <View style={styles.deltaFila}>
              <Ionicons
                name={sube ? 'trending-up' : 'trending-down'}
                size={14}
                color={sube ? colors.accent : colors.warning}
              />
              <AppText variant="small" color={sube ? 'accent' : 'warning'}>
                {diferenciaAsistencias > 0 ? '+' : ''}
                {diferenciaAsistencias} vs ayer
              </AppText>
            </View>
            <AppText variant="small" color="textMuted" style={styles.heroPie}>
              {datos.enGimnasioAhora}{' '}
              {datos.enGimnasioAhora === 1 ? 'persona entrenando ahora' : 'personas entrenando ahora'}
            </AppText>
          </View>
          <GraficoSemanal datos={datos.asistenciasSemana} hoy={hoy} />
        </View>
      </Card>

      <View style={styles.grid}>
        <StatCard
          style={styles.stat}
          etiqueta="Clientes vigentes"
          valor={String(datos.clientesVigentes)}
          icono="people-outline"
          pista={`${datos.totalClientes} registrados`}
        />
        <StatCard
          style={styles.stat}
          etiqueta="Por vencer"
          valor={String(datos.clientesPorVencer)}
          icono="hourglass-outline"
          color={colors.warning}
          pista="Próximos 7 días"
        />
        <StatCard
          style={styles.stat}
          etiqueta="Sin plan"
          valor={String(datos.clientesSinPlan)}
          icono="alert-circle-outline"
          color={colors.danger}
          pista="Para contactar"
        />
        <StatCard
          style={styles.stat}
          etiqueta="Ingresos del mes"
          valores={[
            { monto: formatearMoneda(datos.ingresosMes.usd, 'USD'), moneda: 'USD' },
            { monto: formatearMoneda(datos.ingresosMes.bs, 'VES'), moneda: 'VES' },
          ]}
          icono="cash-outline"
          color={colors.info}
          pista={`${datos.planesActivos} planes activos`}
        />
      </View>

      <View style={styles.acciones}>
        <Button
          titulo="Registrar entrada"
          icono="scan-circle-outline"
          onPress={() => router.push('/asistencia')}
          style={styles.accion}
        />
        <Button
          titulo="Nuevo cliente"
          variante="secondary"
          icono="person-add-outline"
          onPress={() => router.push('/cliente/nuevo')}
          style={styles.accion}
        />
      </View>

      {datos.presentes.length > 0 ? (
        <View style={styles.seccion}>
          <SectionHeader titulo={`En el gimnasio ahora · ${datos.presentes.length}`} />
          <Card padding={14}>
            {datos.presentes.map((asistencia, indice) => (
              <View key={asistencia.id}>
                {indice > 0 ? <Divider /> : null}
                <AsistenciaRow
                  asistencia={asistencia}
                  onPress={() =>
                    router.push({ pathname: '/cliente/[id]', params: { id: String(asistencia.clienteId) } })
                  }
                />
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      <View style={styles.seccion}>
        <SectionHeader titulo="Próximos vencimientos" />
        <Card padding={14}>
          {datos.proximosVencimientos.length === 0 ? (
            <AppText variant="small" color="textMuted">
              Sin vencimientos en los próximos 7 días.
            </AppText>
          ) : (
            datos.proximosVencimientos.map((vencimiento, indice) => (
              <View key={vencimiento.id}>
                {indice > 0 ? <Divider /> : null}
                <FilaVencimiento
                  vencimiento={vencimiento}
                  hoy={hoy}
                  onPress={() =>
                    router.push({ pathname: '/cliente/[id]', params: { id: String(vencimiento.clienteId) } })
                  }
                />
              </View>
            ))
          )}
        </Card>
      </View>

      <AppText variant="small" color="textSubtle" align="center" style={styles.pie}>
        Los datos se guardan en tu dispositivo
      </AppText>
    </Screen>
  );
}

function FilaVencimiento({
  vencimiento,
  hoy,
  onPress,
}: {
  vencimiento: VencimientoDetalle;
  hoy: string;
  onPress: () => void;
}) {
  const dias = diferenciaDias(hoy, vencimiento.fechaFin);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver perfil de ${vencimiento.clienteNombre} ${vencimiento.clienteApellidos}`}
      style={({ pressed }) => [styles.vencimientoFila, pressed && styles.presionado]}
    >
      <Avatar
        nombre={vencimiento.clienteNombre}
        apellidos={vencimiento.clienteApellidos}
        tamano={36}
      />
      <View style={styles.vencimientoInfo}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {vencimiento.clienteNombre} {vencimiento.clienteApellidos}
        </AppText>
        <View style={styles.vencimientoDetalle}>
          <View style={[styles.punto, { backgroundColor: vencimiento.planColor }]} />
          <AppText variant="small" color="textMuted" numberOfLines={1}>
            {vencimiento.planNombre} · {formatearFechaCorta(vencimiento.fechaFin)}
          </AppText>
        </View>
      </View>
      <Badge
        etiqueta={dias <= 0 ? 'Hoy' : `En ${dias} d`}
        tono={dias <= 2 ? 'danger' : 'warning'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  contenido: {
    gap: 16,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  encabezadoTexto: {
    flex: 1,
  },
  marca: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroInfo: {
    flex: 1,
  },
  heroNumero: {
    fontSize: 64,
    lineHeight: 64,
  },
  deltaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroPie: {
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  stat: {
    flexBasis: '46%',
    flexGrow: 1,
  },
  acciones: {
    flexDirection: 'row',
    gap: 10,
  },
  accion: {
    flex: 1,
  },
  seccion: {
    gap: 10,
  },
  vencimientoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  vencimientoInfo: {
    flex: 1,
    gap: 1,
  },
  vencimientoDetalle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  punto: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  presionado: {
    opacity: 0.75,
  },
  pie: {
    marginTop: 4,
  },
});
