import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppHeader } from '@/presentation/components/molecules/AppHeader';
import { ErrorState } from '@/presentation/components/molecules/ErrorState';
import { LoadingState } from '@/presentation/components/molecules/LoadingState';
import { ClienteForm } from '@/presentation/components/organisms/ClienteForm';
import { Screen } from '@/presentation/components/templates/Screen';
import { useClienteDetalle } from '@/presentation/hooks/useClienteDetalle';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { datosClienteDesdeEntidad } from '@/presentation/utils/mapeo';

export default function EditarClienteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clienteId = Number(id);
  const router = useRouter();
  const { datos, cargando, error, recargar } = useClienteDetalle(clienteId);
  const { actualizarCliente } = useServicios();

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader titulo="Editar cliente" onBack={() => router.back()} />
      {cargando && !datos ? (
        <LoadingState />
      ) : error && !datos ? (
        <ErrorState mensaje={error} onReintentar={recargar} />
      ) : datos ? (
        <ClienteForm
          valorInicial={datosClienteDesdeEntidad(datos.cliente)}
          textoBoton="Guardar cambios"
          onGuardar={async (formulario) => {
            await actualizarCliente.ejecutar(clienteId, formulario);
            router.back();
          }}
        />
      ) : null}
    </Screen>
  );
}
