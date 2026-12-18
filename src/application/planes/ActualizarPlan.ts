import type { DatosPlan, Plan } from '@/domain/entities/Plan';
import type { PlanRepository } from '@/domain/repositories/PlanRepository';
import { normalizarDatosPlan, validarDatosPlan } from '@/domain/services/validaciones';
import { ErrorNoEncontrado, ErrorValidacion } from '@/domain/utils/errores';

export class ActualizarPlan {
  constructor(private readonly planes: PlanRepository) {}

  async ejecutar(id: number, datosEntrada: DatosPlan): Promise<Plan> {
    const actual = await this.planes.obtenerPorId(id);
    if (!actual) throw new ErrorNoEncontrado('El plan no existe.');

    const datos = normalizarDatosPlan(datosEntrada);
    const errores = validarDatosPlan(datos);
    if (Object.keys(errores).length > 0) throw new ErrorValidacion(errores);

    return this.planes.actualizar(id, datos);
  }
}
