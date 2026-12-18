import type { Membresia } from '@/domain/entities/Membresia';
import type { Plan } from '@/domain/entities/Plan';
import type { ClienteRepository } from '@/domain/repositories/ClienteRepository';
import type { MembresiaRepository } from '@/domain/repositories/MembresiaRepository';
import type { PlanRepository } from '@/domain/repositories/PlanRepository';
import type { ModoAsignacion } from '@/domain/services/membresiaPolicy';
import { calcularAsignacion } from '@/domain/services/membresiaPolicy';
import { ErrorNoEncontrado, ErrorReglaNegocio } from '@/domain/utils/errores';
import { fechaHoraLocal, hoyISO } from '@/domain/utils/fecha';

export interface ResultadoAsignacion {
  membresia: Membresia;
  plan: Plan;
  modo: ModoAsignacion;
  reemplazadas: number[];
}

export class AsignarMembresia {
  constructor(
    private readonly clientes: ClienteRepository,
    private readonly planes: PlanRepository,
    private readonly membresias: MembresiaRepository,
  ) {}

  async ejecutar(
    clienteId: number,
    planId: number,
    ahora: Date = new Date(),
  ): Promise<ResultadoAsignacion> {
    const hoy = hoyISO(ahora);
    const [cliente, plan] = await Promise.all([
      this.clientes.obtenerPorId(clienteId),
      this.planes.obtenerPorId(planId),
    ]);

    if (!cliente) throw new ErrorNoEncontrado('El cliente no existe.');
    if (!plan) throw new ErrorNoEncontrado('El plan no existe.');
    if (!plan.activo) {
      throw new ErrorReglaNegocio('El plan está inactivo y no puede asignarse.');
    }

    const activas = await this.membresias.listarActivasPorCliente(clienteId);
    const calculo = calcularAsignacion(plan, activas, hoy);

    for (const id of calculo.reemplazarIds) {
      await this.membresias.marcarEstado(id, 'reemplazada');
    }

    const membresia = await this.membresias.crear(
      {
        clienteId,
        planId,
        fechaInicio: calculo.fechaInicio,
        fechaFin: calculo.fechaFin,
        precioPagado: plan.precio,
        estado: 'activa',
      },
      fechaHoraLocal(ahora),
    );

    return {
      membresia,
      plan,
      modo: calculo.modo,
      reemplazadas: calculo.reemplazarIds,
    };
  }
}
