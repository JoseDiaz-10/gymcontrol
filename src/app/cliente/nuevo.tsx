import { useRouter } from 'expo-router';

import { AppText } from '@/presentation/components/atoms/AppText';
import { AppHeader } from '@/presentation/components/molecules/AppHeader';
import { ClienteForm } from '@/presentation/components/organisms/ClienteForm';
import { Screen } from '@/presentation/components/templates/Screen';
import { useServicios } from '@/presentation/providers/ServiciosProvider';

export default function NuevoClienteScreen() {
  const router = useRouter();
  const { crearCliente } = useServicios();

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader titulo="Nuevo cliente" onBack={() => router.back()} />
      <AppText variant="small" color="textMuted">
        Completa los datos del nuevo cliente. Después podrás asignarle un plan.
      </AppText>
      <ClienteForm
        textoBoton="Guardar cliente"
        onGuardar={async (formulario) => {
          const cliente = await crearCliente.ejecutar(formulario);
          router.replace({ pathname: '/cliente/[id]', params: { id: String(cliente.id) } });
        }}
      />
    </Screen>
  );
}
