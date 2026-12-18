import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Button } from '@/presentation/components/atoms/Button';
import { AppHeader } from '@/presentation/components/molecules/AppHeader';
import { ConfirmDialog } from '@/presentation/components/molecules/ConfirmDialog';
import { ErrorState } from '@/presentation/components/molecules/ErrorState';
import { LoadingState } from '@/presentation/components/molecules/LoadingState';
import { PlanForm } from '@/presentation/components/organisms/PlanForm';
import { Screen } from '@/presentation/components/templates/Screen';
import { usePlan } from '@/presentation/hooks/usePlan';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { mensajeDeError } from '@/presentation/utils/errores';
import { datosPlanDesdeEntidad } from '@/presentation/utils/mapeo';

export default function EditarPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const planId = Number(id);
  const router = useRouter();
  const { datos: plan, cargando, error, recargar } = usePlan(planId);
  const { actualizarPlan, eliminarPlan } = useServicios();

  const [confirmar, setConfirmar] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  const eliminar = async () => {
    setEliminando(true);
    try {
      const resultado = await eliminarPlan.ejecutar(planId);
      setConfirmar(false);
      router.back();
      Alert.alert(
        resultado.desactivado ? 'Plan desactivado' : 'Plan eliminado',
        resultado.mensaje,
      );
    } catch (fallo) {
      setConfirmar(false);
      Alert.alert('No se pudo completar', mensajeDeError(fallo));
    } finally {
      setEliminando(false);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader titulo="Editar plan" onBack={() => router.back()} />

      {cargando && !plan ? (
        <LoadingState />
      ) : error && !plan ? (
        <ErrorState mensaje={error} onReintentar={recargar} />
      ) : plan ? (
        <>
          <PlanForm
            valorInicial={datosPlanDesdeEntidad(plan)}
            esEdicion
            textoBoton="Guardar cambios"
            onGuardar={async (datos) => {
              await actualizarPlan.ejecutar(planId, datos);
              router.back();
            }}
          />
          <View style={styles.separador} />
          <Button
            titulo={plan.activo ? 'Eliminar o desactivar plan' : 'Eliminar plan'}
            variante="danger"
            icono="trash-outline"
            anchoCompleto
            onPress={() => setConfirmar(true)}
          />
        </>
      ) : null}

      <ConfirmDialog
        visible={confirmar}
        titulo="¿Eliminar plan?"
        mensaje="Si el plan tiene membresías asociadas se desactivará para nuevas asignaciones; si no tiene, se eliminará definitivamente."
        textoConfirmar="Eliminar"
        peligro
        cargando={eliminando}
        onConfirmar={eliminar}
        onCancelar={() => setConfirmar(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  separador: {
    height: 8,
  },
});
