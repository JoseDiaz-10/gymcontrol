import { useCallback } from 'react';

import type { PlanConSocios } from '@/domain/entities/Plan';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { useConsulta, type ResultadoConsulta } from './useConsulta';

export function usePlanes(incluirInactivos = true): ResultadoConsulta<PlanConSocios[]> {
  const { listarPlanes } = useServicios();
  const consulta = useCallback(
    () => listarPlanes.ejecutar({ incluirInactivos }),
    [listarPlanes, incluirInactivos],
  );
  return useConsulta<PlanConSocios[]>(consulta, []);
}
