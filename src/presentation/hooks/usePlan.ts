import { useCallback } from 'react';

import type { Plan } from '@/domain/entities/Plan';
import { ErrorNoEncontrado } from '@/domain/utils/errores';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { useConsulta, type ResultadoConsulta } from './useConsulta';

export function usePlan(planId: number): ResultadoConsulta<Plan | null> {
  const { obtenerPlan } = useServicios();
  const consulta = useCallback(
    () =>
      Number.isFinite(planId) && planId > 0
        ? obtenerPlan.ejecutar(planId)
        : Promise.reject(new ErrorNoEncontrado('El plan no existe.')),
    [obtenerPlan, planId],
  );
  return useConsulta<Plan | null>(consulta, null);
}
