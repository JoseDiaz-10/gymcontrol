import { useRouter } from 'expo-router';

import { AppText } from '@/presentation/components/atoms/AppText';
import { AppHeader } from '@/presentation/components/molecules/AppHeader';
import { PlanForm } from '@/presentation/components/organisms/PlanForm';
import { Screen } from '@/presentation/components/templates/Screen';
import { useServicios } from '@/presentation/providers/ServiciosProvider';

export default function NuevoPlanScreen() {
  const router = useRouter();
  const { crearPlan } = useServicios();

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader titulo="Nuevo plan" onBack={() => router.back()} />
      <AppText variant="small" color="textMuted">
        Define el precio, la duración y el color con el que se identificará el plan.
      </AppText>
      <PlanForm
        textoBoton="Crear plan"
        onGuardar={async (datos) => {
          await crearPlan.ejecutar(datos);
          router.back();
        }}
      />
    </Screen>
  );
}
