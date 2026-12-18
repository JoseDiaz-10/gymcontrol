import type { AsistenciaRepository } from '@/domain/repositories/AsistenciaRepository';
import { fechaHoraLocal, hoyISO } from '@/domain/utils/fecha';

export type ResultadoRegistroSalida =
  | { estado: 'salida_registrada'; asistenciaId: number; fechaHoraSalida: string }
  | { estado: 'sin_asistencia' };

export class RegistrarSalida {
  constructor(private readonly asistencias: AsistenciaRepository) {}

  async ejecutar(clienteId: number, ahora: Date = new Date()): Promise<ResultadoRegistroSalida> {
    const abierta = await this.asistencias.obtenerAbierta(clienteId, hoyISO(ahora));
    if (!abierta) return { estado: 'sin_asistencia' };

    const fechaHoraSalida = fechaHoraLocal(ahora);
    await this.asistencias.registrarSalida(abierta.id, fechaHoraSalida);
    return { estado: 'salida_registrada', asistenciaId: abierta.id, fechaHoraSalida };
  }
}
