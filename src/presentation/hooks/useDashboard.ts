import { useCallback } from 'react';

import type { ResumenDashboard } from '@/application/dashboard/ObtenerResumenDashboard';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { useConsulta, type ResultadoConsulta } from './useConsulta';

export function useDashboard(): ResultadoConsulta<ResumenDashboard | null> {
  const { obtenerResumenDashboard } = useServicios();
  const consulta = useCallback(
    () => obtenerResumenDashboard.ejecutar(),
    [obtenerResumenDashboard],
  );
  return useConsulta<ResumenDashboard | null>(consulta, null);
}
