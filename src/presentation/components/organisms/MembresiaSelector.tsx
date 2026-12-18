import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Cliente } from '@/domain/entities/Cliente';
import { nombreCompleto } from '@/domain/entities/Cliente';
import type { MembresiaDetalle } from '@/domain/entities/Membresia';
import type { PlanConSocios } from '@/domain/entities/Plan';
import type { ModoAsignacion } from '@/domain/services/membresiaPolicy';
import { calcularAsignacion } from '@/domain/services/membresiaPolicy';
import type { FechaISO } from '@/domain/utils/fecha';
import { AppText } from '@/presentation/components/atoms/AppText';
import { Avatar } from '@/presentation/components/atoms/Avatar';
import { Badge } from '@/presentation/components/atoms/Badge';
import { Button } from '@/presentation/components/atoms/Button';
import { Card } from '@/presentation/components/atoms/Card';
import { Divider } from '@/presentation/components/atoms/Divider';
import { Banner } from '@/presentation/components/molecules/Banner';
import { EmptyState } from '@/presentation/components/molecules/EmptyState';
import { PlanOption } from '@/presentation/components/molecules/PlanOption';
import { SectionHeader } from '@/presentation/components/molecules/SectionHeader';
import { colors } from '@/presentation/theme/tokens';
import { formatearFechaCorta, formatearMoneda } from '@/presentation/utils/formatters';

export interface MembresiaSelectorProps {
  cliente: Cliente;
  planes: PlanConSocios[];
  membresiasActivas: MembresiaDetalle[];
  membresiaVigente: MembresiaDetalle | null;
  hoy: FechaISO;
  cargando: boolean;
  onConfirmar: (planId: number) => Promise<void>;
}

const TITULOS_MODO: Record<ModoAsignacion, string> = {
  nueva: 'Nueva membresía',
  renovacion: 'Renovación',
  cambio: 'Cambio de plan',
};

const BOTONES_MODO: Record<ModoAsignacion, string> = {
  nueva: 'Asignar plan',
  renovacion: 'Confirmar renovación',
  cambio: 'Cambiar plan',
};

const TONOS_MODO: Record<ModoAsignacion, 'info' | 'success' | 'warning'> = {
  nueva: 'info',
  renovacion: 'success',
  cambio: 'warning',
};

export function MembresiaSelector({
  cliente,
  planes,
  membresiasActivas,
  membresiaVigente,
  hoy,
  cargando,
  onConfirmar,
}: MembresiaSelectorProps) {
  const planesActivos = planes.filter((plan) => plan.activo);
  const planPreferido =
    (membresiaVigente &&
      planesActivos.find((plan) => plan.id === membresiaVigente.planId)?.id) ??
    planesActivos[0]?.id ??
    null;
  const [seleccionadoId, setSeleccionadoId] = useState<number | null>(planPreferido);
  const seleccionadoValido = planesActivos.some((plan) => plan.id === seleccionadoId)
    ? seleccionadoId
    : planPreferido;

  const planSeleccionado = planesActivos.find((plan) => plan.id === seleccionadoValido) ?? null;
  const calculo = planSeleccionado
    ? calcularAsignacion(planSeleccionado, membresiasActivas, hoy)
    : null;

  return (
    <View style={styles.contenedor}>
      <Card padding={14}>
        <View style={styles.clienteFila}>
          <Avatar nombre={cliente.nombre} apellidos={cliente.apellidos} tamano={40} />
          <View style={styles.clienteInfo}>
            <AppText variant="bodyStrong" numberOfLines={1}>
              {nombreCompleto(cliente)}
            </AppText>
            <AppText variant="small" color="textMuted" numberOfLines={1}>
              {membresiaVigente
                ? `Plan actual: ${membresiaVigente.planNombre} · vence ${formatearFechaCorta(membresiaVigente.fechaFin)}`
                : 'Sin membresía vigente'}
            </AppText>
          </View>
        </View>
      </Card>

      {planesActivos.length === 0 ? (
        <EmptyState
          icono="pricetags-outline"
          titulo="No hay planes activos"
          mensaje="Crea un plan o activa uno existente desde la pestaña Planes para poder asignarlo."
        />
      ) : (
        <>
          <SectionHeader titulo="Elige un plan" />
          <View style={styles.opciones}>
            {planesActivos.map((plan) => (
              <PlanOption
                key={plan.id}
                plan={plan}
                seleccionado={plan.id === seleccionadoValido}
                onPress={() => setSeleccionadoId(plan.id)}
              />
            ))}
          </View>
        </>
      )}

      {planSeleccionado && calculo ? (
        <>
          <SectionHeader titulo="Resumen" />
          <Card acento={planSeleccionado.color}>
            <View style={styles.resumenFila}>
              <AppText variant="caption" color="textMuted">
                Tipo de operación
              </AppText>
              <Badge etiqueta={TITULOS_MODO[calculo.modo]} tono={TONOS_MODO[calculo.modo]} />
            </View>

            <View style={styles.fechasFila}>
              <View style={styles.fechaColumna}>
                <AppText variant="caption" color="textMuted">
                  Inicio
                </AppText>
                <AppText variant="subtitle">{formatearFechaCorta(calculo.fechaInicio)}</AppText>
              </View>
              <Ionicons name="arrow-forward" size={16} color={colors.textSubtle} />
              <View style={styles.fechaColumna}>
                <AppText variant="caption" color="textMuted">
                  Fin
                </AppText>
                <AppText variant="subtitle">{formatearFechaCorta(calculo.fechaFin)}</AppText>
              </View>
              <View style={[styles.fechaColumna, styles.fechaTotal]}>
                <AppText variant="caption" color="textMuted">
                  Total
                </AppText>
                <AppText variant="price" color={planSeleccionado.color}>
                  {formatearMoneda(planSeleccionado.precio, planSeleccionado.moneda)}
                </AppText>
              </View>
            </View>

            <Divider style={styles.divisor} />
            <AppText variant="small" color="textMuted">
              {textoExplicativo(calculo.modo, planSeleccionado.duracionDias)}
            </AppText>
          </Card>

          {calculo.modo === 'cambio' && membresiaVigente ? (
            <Banner
              tono="warning"
              mensaje={`Se reemplazará el plan ${membresiaVigente.planNombre} vigente. Los días restantes no se conservan.`}
            />
          ) : null}

          <Button
            titulo={BOTONES_MODO[calculo.modo]}
            icono="checkmark"
            tamano="lg"
            anchoCompleto
            cargando={cargando}
            onPress={() => onConfirmar(planSeleccionado.id)}
          />
        </>
      ) : null}
    </View>
  );
}

function textoExplicativo(modo: ModoAsignacion, duracionDias: number): string {
  if (modo === 'renovacion') {
    return `La renovación se agenda a continuación de la membresía actual y suma ${duracionDias} días de acceso.`;
  }
  if (modo === 'cambio') {
    return `El nuevo plan empieza hoy y reemplaza al plan vigente por ${duracionDias} días.`;
  }
  return `La membresía cubre ${duracionDias} días a partir de hoy.`;
}

const styles = StyleSheet.create({
  contenedor: {
    gap: 16,
  },
  clienteFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  clienteInfo: {
    flex: 1,
    gap: 1,
  },
  opciones: {
    gap: 10,
  },
  resumenFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  fechasFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
  },
  fechaColumna: {
    gap: 2,
  },
  fechaTotal: {
    flex: 1,
    alignItems: 'flex-end',
  },
  divisor: {
    marginVertical: 12,
  },
});
