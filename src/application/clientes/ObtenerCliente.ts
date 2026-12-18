import type { Asistencia } from '@/domain/entities/Asistencia';
import type { Cliente } from '@/domain/entities/Cliente';
import type { MembresiaDetalle } from '@/domain/entities/Membresia';
import { esMembresiaVigente } from '@/domain/entities/Membresia';
import type { AsistenciaRepository } from '@/domain/repositories/AsistenciaRepository';
import type { ClienteRepository } from '@/domain/repositories/ClienteRepository';
import type { MembresiaRepository } from '@/domain/repositories/MembresiaRepository';
import { ErrorNoEncontrado } from '@/domain/utils/errores';
import type { FechaISO } from '@/domain/utils/fecha';
import { hoyISO } from '@/domain/utils/fecha';

export interface DetalleCliente {
  cliente: Cliente;
  membresiaVigente: MembresiaDetalle | null;
  proximaMembresia: MembresiaDetalle | null;
  membresiasActivas: MembresiaDetalle[];
  historialMembresias: MembresiaDetalle[];
  asistencias: Asistencia[];
}

export class ObtenerCliente {
  constructor(
    private readonly clientes: ClienteRepository,
    private readonly membresias: MembresiaRepository,
    private readonly asistencias: AsistenciaRepository,
  ) {}

  async ejecutar(id: number, hoy: FechaISO = hoyISO()): Promise<DetalleCliente> {
    const cliente = await this.clientes.obtenerPorId(id);
    if (!cliente) throw new ErrorNoEncontrado('El cliente no existe.');

    const [activas, historial, asistencias] = await Promise.all([
      this.membresias.listarActivasPorCliente(id),
      this.membresias.listarPorCliente(id),
      this.asistencias.listarPorCliente(id, 8),
    ]);

    const vigentes = activas
      .filter((membresia) => esMembresiaVigente(membresia, hoy))
      .sort((a, b) => b.fechaFin.localeCompare(a.fechaFin));
    const programadas = activas
      .filter((membresia) => membresia.fechaInicio > hoy)
      .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio));

    return {
      cliente,
      membresiaVigente: vigentes[0] ?? null,
      proximaMembresia: programadas[0] ?? null,
      membresiasActivas: activas,
      historialMembresias: historial,
      asistencias,
    };
  }
}
