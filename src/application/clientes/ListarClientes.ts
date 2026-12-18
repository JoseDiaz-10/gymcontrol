import type { ClienteResumen } from '@/domain/entities/Cliente';
import type { ClienteRepository } from '@/domain/repositories/ClienteRepository';
import type { FiltroClientes } from '@/domain/services/clienteFiltros';
import { filtrarClientes } from '@/domain/services/clienteFiltros';
import type { FechaISO } from '@/domain/utils/fecha';
import { hoyISO } from '@/domain/utils/fecha';

export class ListarClientes {
  constructor(private readonly clientes: ClienteRepository) {}

  async ejecutar(
    filtro: FiltroClientes = {},
    hoy: FechaISO = hoyISO(),
  ): Promise<ClienteResumen[]> {
    const resumenes = await this.clientes.listar(hoy);
    return filtrarClientes(resumenes, filtro, hoy);
  }
}
