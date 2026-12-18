import type { AsistenciaDetalle } from '@/domain/entities/Asistencia';
import type { AsistenciaRepository } from '@/domain/repositories/AsistenciaRepository';
import type { FechaISO } from '@/domain/utils/fecha';
import { hoyISO } from '@/domain/utils/fecha';

export class ListarAsistenciasHoy {
  constructor(private readonly asistencias: AsistenciaRepository) {}

  async ejecutar(hoy: FechaISO = hoyISO()): Promise<AsistenciaDetalle[]> {
    return this.asistencias.listarPorFecha(hoy);
  }
}
