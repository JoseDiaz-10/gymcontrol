import type { MembresiaRepository } from '@/domain/repositories/MembresiaRepository';

export interface ResultadoCancelacion {
  canceladas: number;
}

export class CancelarMembresia {
  constructor(private readonly membresias: MembresiaRepository) {}

  async ejecutar(clienteId: number): Promise<ResultadoCancelacion> {
    const activas = await this.membresias.listarActivasPorCliente(clienteId);
    for (const membresia of activas) {
      await this.membresias.marcarEstado(membresia.id, 'cancelada');
    }
    return { canceladas: activas.length };
  }
}
