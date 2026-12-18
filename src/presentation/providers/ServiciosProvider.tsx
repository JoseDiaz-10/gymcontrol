import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import { crearServicios, type Servicios } from '@/di/contenedor';

const ServiciosContext = createContext<Servicios | null>(null);

export function ServiciosProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const servicios = useMemo(() => crearServicios(db), [db]);
  return <ServiciosContext.Provider value={servicios}>{children}</ServiciosContext.Provider>;
}

export function useServicios(): Servicios {
  const servicios = useContext(ServiciosContext);
  if (!servicios) {
    throw new Error('useServicios debe usarse dentro de ServiciosProvider.');
  }
  return servicios;
}
