import type { FechaISO } from '../utils/fecha';

export interface Asistencia {
  id: number;
  clienteId: number;
  fechaHoraEntrada: string;
  fechaHoraSalida: string | null;
  fecha: FechaISO;
  creadoEn: string;
}

export interface DatosNuevaAsistencia {
  clienteId: number;
  fechaHoraEntrada: string;
  fecha: FechaISO;
}

export interface AsistenciaDetalle extends Asistencia {
  clienteNombre: string;
  clienteApellidos: string;
  planNombre: string | null;
  planColor: string | null;
}
