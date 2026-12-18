import type { PlanConSocios } from '@/domain/entities/Plan';
import type { PlanRepository } from '@/domain/repositories/PlanRepository';
import type { FechaISO } from '@/domain/utils/fecha';
import { hoyISO } from '@/domain/utils/fecha';

export interface OpcionesListarPlanes {
  incluirInactivos?: boolean;
}

export class ListarPlanes {
  constructor(private readonly planes: PlanRepository) {}

  async ejecutar(
    opciones: OpcionesListarPlanes = {},
    hoy: FechaISO = hoyISO(),
  ): Promise<PlanConSocios[]> {
    return this.planes.listar(hoy, opciones.incluirInactivos ?? true);
  }
}
