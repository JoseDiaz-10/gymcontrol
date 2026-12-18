/** Moneda en la que se cobra un plan: dólares o bolívares. */
export type Moneda = 'USD' | 'VES';

export const MONEDAS: Moneda[] = ['USD', 'VES'];

/** Totales de ingresos separados por moneda (no se suman entre sí). */
export interface IngresosPorMoneda {
  usd: number;
  bs: number;
}

export interface Plan {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  moneda: Moneda;
  duracionDias: number;
  color: string;
  activo: boolean;
  creadoEn: string;
}

export interface DatosPlan {
  nombre: string;
  descripcion: string | null;
  precio: number;
  moneda: Moneda;
  duracionDias: number;
  color: string;
  activo: boolean;
}

export interface PlanConSocios extends Plan {
  sociosVigentes: number;
}
