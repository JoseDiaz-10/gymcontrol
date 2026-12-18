import type { Cliente, ClienteResumen, DatosCliente } from '../entities/Cliente';
import type { FechaISO } from '../utils/fecha';

export interface ClienteRepository {
  crear(datos: DatosCliente, creadoEn: string): Promise<Cliente>;
  actualizar(id: number, datos: DatosCliente): Promise<Cliente>;
  obtenerPorId(id: number): Promise<Cliente | null>;
  buscarPorTelefono(telefono: string, excluirId?: number): Promise<Cliente | null>;
  listar(hoy: FechaISO): Promise<ClienteResumen[]>;
  eliminar(id: number): Promise<void>;
}
