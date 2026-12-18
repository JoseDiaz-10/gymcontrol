import { useCallback } from 'react';

import type { AsistenciaDetalle } from '@/domain/entities/Asistencia';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { useConsulta, type ResultadoConsulta } from './useConsulta';

export function useAsistenciasHoy(): ResultadoConsulta<AsistenciaDetalle[]> {
  const { listarAsistenciasHoy } = useServicios();
  const consulta = useCallback(() => listarAsistenciasHoy.ejecutar(), [listarAsistenciasHoy]);
  return useConsulta<AsistenciaDetalle[]>(consulta, []);
}
