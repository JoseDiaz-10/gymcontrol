import type { Cliente, DatosCliente } from '@/domain/entities/Cliente';
import type { ClienteRepository } from '@/domain/repositories/ClienteRepository';
import {
  normalizarDatosCliente,
  validarDatosCliente,
} from '@/domain/services/validaciones';
import { ErrorValidacion } from '@/domain/utils/errores';
import { fechaHoraLocal, hoyISO } from '@/domain/utils/fecha';

export class CrearCliente {
  constructor(private readonly clientes: ClienteRepository) {}

  async ejecutar(datosEntrada: DatosCliente, ahora: Date = new Date()): Promise<Cliente> {
    const datos = normalizarDatosCliente(datosEntrada);
    const errores = validarDatosCliente(datos, hoyISO(ahora));
    if (Object.keys(errores).length > 0) throw new ErrorValidacion(errores);

    if (datos.telefono) {
      const existente = await this.clientes.buscarPorTelefono(datos.telefono);
      if (existente) {
        throw new ErrorValidacion({
          telefono: 'Ya existe un cliente registrado con este teléfono.',
        });
      }
    }

    return this.clientes.crear(datos, fechaHoraLocal(ahora));
  }
}
