import type { Cliente, DatosCliente } from '@/domain/entities/Cliente';
import type { ClienteRepository } from '@/domain/repositories/ClienteRepository';
import {
  normalizarDatosCliente,
  validarDatosCliente,
} from '@/domain/services/validaciones';
import { ErrorNoEncontrado, ErrorValidacion } from '@/domain/utils/errores';
import { hoyISO } from '@/domain/utils/fecha';

export class ActualizarCliente {
  constructor(private readonly clientes: ClienteRepository) {}

  async ejecutar(
    id: number,
    datosEntrada: DatosCliente,
    ahora: Date = new Date(),
  ): Promise<Cliente> {
    const actual = await this.clientes.obtenerPorId(id);
    if (!actual) throw new ErrorNoEncontrado('El cliente no existe.');

    const datos = normalizarDatosCliente(datosEntrada);
    const errores = validarDatosCliente(datos, hoyISO(ahora));
    if (Object.keys(errores).length > 0) throw new ErrorValidacion(errores);

    if (datos.telefono) {
      const existente = await this.clientes.buscarPorTelefono(datos.telefono, id);
      if (existente) {
        throw new ErrorValidacion({
          telefono: 'Ya existe otro cliente registrado con este teléfono.',
        });
      }
    }

    return this.clientes.actualizar(id, datos);
  }
}
