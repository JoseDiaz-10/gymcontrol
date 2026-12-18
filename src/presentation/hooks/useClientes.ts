import { useCallback } from 'react';

import type { ClienteResumen } from '@/domain/entities/Cliente';
import type { FiltroEstadoCliente } from '@/domain/services/clienteFiltros';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { useConsulta, type ResultadoConsulta } from './useConsulta';

export function useClientes(
  texto: string,
  estado: FiltroEstadoCliente,
): ResultadoConsulta<ClienteResumen[]> {
  const { listarClientes } = useServicios();
  const consulta = useCallback(
    () => listarClientes.ejecutar({ texto, estado }),
    [listarClientes, texto, estado],
  );
  return useConsulta<ClienteResumen[]>(consulta, []);
}
