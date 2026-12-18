import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { hoyISO } from '@/domain/utils/fecha';
import { AppHeader } from '@/presentation/components/molecules/AppHeader';
import { Banner } from '@/presentation/components/molecules/Banner';
import { ErrorState } from '@/presentation/components/molecules/ErrorState';
import { LoadingState } from '@/presentation/components/molecules/LoadingState';
import { MembresiaSelector } from '@/presentation/components/organisms/MembresiaSelector';
import { Screen } from '@/presentation/components/templates/Screen';
import { useClienteDetalle } from '@/presentation/hooks/useClienteDetalle';
import { usePlanes } from '@/presentation/hooks/usePlanes';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { mensajeDeError } from '@/presentation/utils/errores';

export default function MembresiaClienteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clienteId = Number(id);
  const router = useRouter();
  const hoy = hoyISO();

  const { datos, cargando, error, recargar } = useClienteDetalle(clienteId);
  const {
    datos: planes,
    cargando: cargandoPlanes,
    error: errorPlanes,
    recargar: recargarPlanes,
  } = usePlanes(false);
  const { asignarMembresia } = useServicios();

  const [asignando, setAsignando] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const confirmar = async (planId: number) => {
    setAsignando(true);
    setErrorAccion(null);
    try {
      await asignarMembresia.ejecutar(clienteId, planId);
      router.back();
    } catch (fallo) {
      setErrorAccion(mensajeDeError(fallo));
    } finally {
      setAsignando(false);
    }
  };

  const cargandoInicial = (cargando && !datos) || (cargandoPlanes && planes.length === 0);
  const errorInicial =
    (!datos && error) || (planes.length === 0 && errorPlanes) ? (error ?? errorPlanes) : null;

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader titulo="Membresía" onBack={() => router.back()} />

      {cargandoInicial ? (
        <LoadingState />
      ) : errorInicial ? (
        <ErrorState
          mensaje={errorInicial}
          onReintentar={() => {
            recargar();
            recargarPlanes();
          }}
        />
      ) : datos ? (
        <>
          {errorAccion ? (
            <Banner mensaje={errorAccion} tono="danger" onCerrar={() => setErrorAccion(null)} />
          ) : null}
          <MembresiaSelector
            cliente={datos.cliente}
            planes={planes}
            membresiasActivas={datos.membresiasActivas}
            membresiaVigente={datos.membresiaVigente}
            hoy={hoy}
            cargando={asignando}
            onConfirmar={confirmar}
          />
        </>
      ) : null}
    </Screen>
  );
}
