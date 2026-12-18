import type { PlanRepository } from '@/domain/repositories/PlanRepository';
import { ErrorNoEncontrado } from '@/domain/utils/errores';

export interface ResultadoEliminarPlan {
  eliminado: boolean;
  desactivado: boolean;
  mensaje: string;
}

export class EliminarPlan {
  constructor(private readonly planes: PlanRepository) {}

  async ejecutar(id: number): Promise<ResultadoEliminarPlan> {
    const plan = await this.planes.obtenerPorId(id);
    if (!plan) throw new ErrorNoEncontrado('El plan no existe.');

    const membresiasAsociadas = await this.planes.contarMembresias(id);
    if (membresiasAsociadas > 0) {
      if (!plan.activo) {
        return {
          eliminado: false,
          desactivado: true,
          mensaje:
            'El plan está inactivo y conserva membresías en el historial, por lo que no se puede eliminar.',
        };
      }
      await this.planes.actualizar(id, {
        nombre: plan.nombre,
        descripcion: plan.descripcion,
        precio: plan.precio,
        moneda: plan.moneda,
        duracionDias: plan.duracionDias,
        color: plan.color,
        activo: false,
      });
      return {
        eliminado: false,
        desactivado: true,
        mensaje: 'El plan tiene membresías asociadas y se desactivó para nuevas asignaciones.',
      };
    }

    await this.planes.eliminar(id);
    return { eliminado: true, desactivado: false, mensaje: 'Plan eliminado.' };
  }
}
