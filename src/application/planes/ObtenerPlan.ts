import type { Plan } from '@/domain/entities/Plan';
import type { PlanRepository } from '@/domain/repositories/PlanRepository';
import { ErrorNoEncontrado } from '@/domain/utils/errores';

export class ObtenerPlan {
  constructor(private readonly planes: PlanRepository) {}

  async ejecutar(id: number): Promise<Plan> {
    const plan = await this.planes.obtenerPorId(id);
    if (!plan) throw new ErrorNoEncontrado('El plan no existe.');
    return plan;
  }
}
