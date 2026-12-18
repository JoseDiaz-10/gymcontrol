import type { Asistencia } from '@/domain/entities/Asistencia';
import { esMembresiaVigente } from '@/domain/entities/Membresia';
import type { AsistenciaRepository } from '@/domain/repositories/AsistenciaRepository';
import type { ClienteRepository } from '@/domain/repositories/ClienteRepository';
import type { MembresiaRepository } from '@/domain/repositories/MembresiaRepository';
import { fechaHoraLocal, hoyISO } from '@/domain/utils/fecha';

export type ResultadoRegistroAsistencia =
  | { estado: 'registrada'; asistencia: Asistencia }
  | { estado: 'ya_en_gimnasio'; asistencia: Asistencia }
  | { estado: 'ya_asistio'; asistencia: Asistencia }
  | { estado: 'sin_membresia' }
  | { estado: 'cliente_no_encontrado' };

/**
 * Registra la visita del día. Cada cliente puede tener una sola visita diaria:
 * si ya salió, no se crea otra asistencia hasta el día siguiente.
 */
export class RegistrarAsistencia {
  constructor(
    private readonly clientes: ClienteRepository,
    private readonly membresias: MembresiaRepository,
    private readonly asistencias: AsistenciaRepository,
  ) {}

  async ejecutar(
    clienteId: number,
    ahora: Date = new Date(),
  ): Promise<ResultadoRegistroAsistencia> {
    const fecha = hoyISO(ahora);
    const cliente = await this.clientes.obtenerPorId(clienteId);
    if (!cliente) return { estado: 'cliente_no_encontrado' };

    const visitaDelDia = await this.asistencias.obtenerDelDia(clienteId, fecha);
    if (visitaDelDia) {
      return visitaDelDia.fechaHoraSalida === null
        ? { estado: 'ya_en_gimnasio', asistencia: visitaDelDia }
        : { estado: 'ya_asistio', asistencia: visitaDelDia };
    }

    const activas = await this.membresias.listarActivasPorCliente(clienteId);
    const vigente = activas.find((membresia) => esMembresiaVigente(membresia, fecha));
    if (!vigente) return { estado: 'sin_membresia' };

    const marcaTiempo = fechaHoraLocal(ahora);
    const asistencia = await this.asistencias.crear(
      { clienteId, fechaHoraEntrada: marcaTiempo, fecha },
      marcaTiempo,
    );
    return { estado: 'registrada', asistencia };
  }
}
