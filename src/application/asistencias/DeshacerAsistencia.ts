import type { Asistencia } from '@/domain/entities/Asistencia';
import type { AsistenciaRepository } from '@/domain/repositories/AsistenciaRepository';
import { hoyISO } from '@/domain/utils/fecha';

export type ResultadoDeshacerAsistencia =
  | { estado: 'deshecha'; asistencia: Asistencia }
  | { estado: 'sin_asistencia' };

/**
 * Elimina la visita de hoy del cliente para corregir un marcado por error.
 * Funciona tanto si la visita está abierta como si ya se registró la salida.
 */
export class DeshacerAsistencia {
  constructor(private readonly asistencias: AsistenciaRepository) {}

  async ejecutar(
    clienteId: number,
    ahora: Date = new Date(),
  ): Promise<ResultadoDeshacerAsistencia> {
    const visita = await this.asistencias.obtenerDelDia(clienteId, hoyISO(ahora));
    if (!visita) return { estado: 'sin_asistencia' };

    await this.asistencias.eliminar(visita.id);
    return { estado: 'deshecha', asistencia: visita };
  }
}
