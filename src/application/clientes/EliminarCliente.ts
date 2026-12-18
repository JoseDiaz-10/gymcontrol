import type { ClienteRepository } from '@/domain/repositories/ClienteRepository';
import { ErrorNoEncontrado } from '@/domain/utils/errores';

export class EliminarCliente {
  constructor(private readonly clientes: ClienteRepository) {}

  async ejecutar(id: number): Promise<void> {
    const cliente = await this.clientes.obtenerPorId(id);
    if (!cliente) throw new ErrorNoEncontrado('El cliente no existe.');
    await this.clientes.eliminar(id);
  }
}
