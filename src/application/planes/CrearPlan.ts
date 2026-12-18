import type { DatosPlan, Plan } from '@/domain/entities/Plan';
import type { PlanRepository } from '@/domain/repositories/PlanRepository';
import { normalizarDatosPlan, validarDatosPlan } from '@/domain/services/validaciones';
import { ErrorValidacion } from '@/domain/utils/errores';
import { fechaHoraLocal } from '@/domain/utils/fecha';

export class CrearPlan {
  constructor(private readonly planes: PlanRepository) {}

  async ejecutar(datosEntrada: DatosPlan, ahora: Date = new Date()): Promise<Plan> {
    const datos = normalizarDatosPlan(datosEntrada);
    const errores = validarDatosPlan(datos);
    if (Object.keys(errores).length > 0) throw new ErrorValidacion(errores);
    return this.planes.crear(datos, fechaHoraLocal(ahora));
  }
}
