import { useCallback } from 'react';

import type { DetalleCliente } from '@/application/clientes/ObtenerCliente';
import { ErrorNoEncontrado } from '@/domain/utils/errores';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { useConsulta, type ResultadoConsulta } from './useConsulta';

export function useClienteDetalle(
  clienteId: number,
): ResultadoConsulta<DetalleCliente | null> {
  const { obtenerCliente } = useServicios();
  const consulta = useCallback(
    () =>
      Number.isFinite(clienteId) && clienteId > 0
        ? obtenerCliente.ejecutar(clienteId)
        : Promise.reject(new ErrorNoEncontrado('El cliente no existe.')),
    [obtenerCliente, clienteId],
  );
  return useConsulta<DetalleCliente | null>(consulta, null);
}
