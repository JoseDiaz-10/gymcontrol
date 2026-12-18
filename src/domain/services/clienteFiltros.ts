import type { ClienteResumen } from '../entities/Cliente';
import { nombreCompleto } from '../entities/Cliente';
import { DIAS_AVISO_VENCIMIENTO } from '../entities/Membresia';
import type { FechaISO } from '../utils/fecha';
import { diferenciaDias } from '../utils/fecha';
import { normalizarTexto } from './validaciones';

export type FiltroEstadoCliente = 'todos' | 'vigentes' | 'por_vencer' | 'sin_plan';

export interface FiltroClientes {
  texto?: string;
  estado?: FiltroEstadoCliente;
}

export function filtrarClientes(
  clientes: ClienteResumen[],
  filtro: FiltroClientes,
  hoy: FechaISO,
): ClienteResumen[] {
  const texto = filtro.texto ? normalizarTexto(filtro.texto) : '';
  const estado = filtro.estado ?? 'todos';

  return clientes
    .filter((cliente) => {
      if (texto) {
        const contenido = normalizarTexto(
          `${nombreCompleto(cliente)} ${cliente.telefono ?? ''} ${cliente.email ?? ''}`,
        );
        if (!contenido.includes(texto)) return false;
      }

      const vigente = cliente.membresiaVigente;
      if (estado === 'vigentes') return vigente !== null;
      if (estado === 'por_vencer') {
        return vigente !== null && diferenciaDias(hoy, vigente.fechaFin) <= DIAS_AVISO_VENCIMIENTO;
      }
      if (estado === 'sin_plan') return vigente === null;
      return true;
    })
    .sort((a, b) =>
      nombreCompleto(a).localeCompare(nombreCompleto(b), 'es', { sensitivity: 'base' }),
    );
}
