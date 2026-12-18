import type { DatosPlan, Plan, PlanConSocios } from '../entities/Plan';
import type { FechaISO } from '../utils/fecha';

export interface PlanRepository {
  crear(datos: DatosPlan, creadoEn: string): Promise<Plan>;
  actualizar(id: number, datos: DatosPlan): Promise<Plan>;
  obtenerPorId(id: number): Promise<Plan | null>;
  listar(hoy: FechaISO, incluirInactivos: boolean): Promise<PlanConSocios[]>;
  contarMembresias(planId: number): Promise<number>;
  eliminar(id: number): Promise<void>;
}
