import type {
  Asistencia,
  AsistenciaDetalle,
  DatosNuevaAsistencia,
} from '../entities/Asistencia';
import type { FechaISO } from '../utils/fecha';

export interface AsistenciaRepository {
  crear(datos: DatosNuevaAsistencia, creadoEn: string): Promise<Asistencia>;
  obtenerAbierta(clienteId: number, fecha: FechaISO): Promise<Asistencia | null>;
  obtenerDelDia(clienteId: number, fecha: FechaISO): Promise<Asistencia | null>;
  registrarSalida(id: number, fechaHoraSalida: string): Promise<void>;
  eliminar(id: number): Promise<void>;
  listarPorFecha(fecha: FechaISO): Promise<AsistenciaDetalle[]>;
  listarPorCliente(clienteId: number, limite: number): Promise<Asistencia[]>;
  contarPorFecha(fecha: FechaISO): Promise<number>;
  contarPorRango(desde: FechaISO, hasta: FechaISO): Promise<Record<FechaISO, number>>;
}
