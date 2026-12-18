import type { ClienteResumen } from '@/domain/entities/Cliente';
import type { EstadoMembresiaVisible, MembresiaDetalle } from '@/domain/entities/Membresia';
import { estadoMembresiaVisible } from '@/domain/entities/Membresia';
import type { FechaISO } from '@/domain/utils/fecha';
import { diferenciaDias } from '@/domain/utils/fecha';
import { formatearFechaCorta } from './formatters';

export type TonoBadge = 'success' | 'warning' | 'danger' | 'neutral' | 'info' | 'accent' | 'violet';

export interface EstadoClienteUI {
  etiqueta: string;
  tono: TonoBadge;
  detalle: string;
}

export function estadoClienteUI(cliente: ClienteResumen, hoy: FechaISO): EstadoClienteUI {
  const vigente = cliente.membresiaVigente;
  if (vigente) {
    const dias = diferenciaDias(hoy, vigente.fechaFin);
    if (dias <= 0) {
      return {
        etiqueta: 'Vence hoy',
        tono: 'warning',
        detalle: `${vigente.planNombre} · último día`,
      };
    }
    if (dias <= 7) {
      return {
        etiqueta: `Vence en ${dias} d`,
        tono: 'warning',
        detalle: `${vigente.planNombre} · vence ${formatearFechaCorta(vigente.fechaFin)}`,
      };
    }
    return {
      etiqueta: 'Activo',
      tono: 'success',
      detalle: `${vigente.planNombre} · vence ${formatearFechaCorta(vigente.fechaFin)}`,
    };
  }

  if (cliente.proximaMembresia) {
    return {
      etiqueta: 'Programado',
      tono: 'info',
      detalle: `${cliente.proximaMembresia.planNombre} · inicia ${formatearFechaCorta(cliente.proximaMembresia.fechaInicio)}`,
    };
  }

  return { etiqueta: 'Sin plan', tono: 'danger', detalle: 'Sin membresía activa' };
}

const ETIQUETAS_MEMBRESIA: Record<EstadoMembresiaVisible, { texto: string; tono: TonoBadge }> = {
  vigente: { texto: 'Vigente', tono: 'success' },
  por_vencer: { texto: 'Por vencer', tono: 'warning' },
  programada: { texto: 'Programada', tono: 'info' },
  vencida: { texto: 'Vencida', tono: 'danger' },
  cancelada: { texto: 'Cancelada', tono: 'neutral' },
  reemplazada: { texto: 'Reemplazada', tono: 'neutral' },
};

export function estadoMembresiaUI(
  membresia: MembresiaDetalle,
  hoy: FechaISO,
): { texto: string; tono: TonoBadge } {
  return ETIQUETAS_MEMBRESIA[estadoMembresiaVisible(membresia, hoy)];
}
