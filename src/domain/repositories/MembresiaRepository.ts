import type {
  DatosNuevaMembresia,
  EstadoMembresia,
  Membresia,
  MembresiaDetalle,
  VencimientoDetalle,
} from '../entities/Membresia';
import type { IngresosPorMoneda } from '../entities/Plan';
import type { FechaISO } from '../utils/fecha';

export interface MembresiaRepository {
  crear(datos: DatosNuevaMembresia, creadoEn: string): Promise<Membresia>;
  obtenerPorId(id: number): Promise<MembresiaDetalle | null>;
  listarActivasPorCliente(clienteId: number): Promise<MembresiaDetalle[]>;
  listarPorCliente(clienteId: number): Promise<MembresiaDetalle[]>;
  marcarEstado(id: number, estado: EstadoMembresia): Promise<void>;
  listarProximosVencimientos(
    hoy: FechaISO,
    diasAviso: number,
    limite: number,
  ): Promise<VencimientoDetalle[]>;
  ingresosEntre(desde: FechaISO, hasta: FechaISO): Promise<IngresosPorMoneda>;
}
