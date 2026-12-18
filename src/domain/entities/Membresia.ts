import type { Moneda } from './Plan';
import type { FechaISO } from '../utils/fecha';
import { diferenciaDias } from '../utils/fecha';

export type EstadoMembresia = 'activa' | 'vencida' | 'cancelada' | 'reemplazada';

export interface Membresia {
  id: number;
  clienteId: number;
  planId: number;
  fechaInicio: FechaISO;
  fechaFin: FechaISO;
  precioPagado: number;
  estado: EstadoMembresia;
  creadoEn: string;
}

export interface MembresiaDetalle extends Membresia {
  planNombre: string;
  planColor: string;
  planMoneda: Moneda;
  planDuracionDias: number;
}

export interface DatosNuevaMembresia {
  clienteId: number;
  planId: number;
  fechaInicio: FechaISO;
  fechaFin: FechaISO;
  precioPagado: number;
  estado: EstadoMembresia;
}

export interface VencimientoDetalle extends MembresiaDetalle {
  clienteNombre: string;
  clienteApellidos: string;
  clienteTelefono: string | null;
}

export type EstadoMembresiaVisible =
  | 'vigente'
  | 'por_vencer'
  | 'programada'
  | 'vencida'
  | 'cancelada'
  | 'reemplazada';

export const DIAS_AVISO_VENCIMIENTO = 7;

type DatosVigencia = Pick<Membresia, 'estado' | 'fechaInicio' | 'fechaFin'>;

export function esMembresiaVigente(membresia: DatosVigencia, hoy: FechaISO): boolean {
  return membresia.estado === 'activa' && membresia.fechaInicio <= hoy && membresia.fechaFin >= hoy;
}

export function estadoMembresiaVisible(membresia: DatosVigencia, hoy: FechaISO): EstadoMembresiaVisible {
  if (membresia.estado === 'cancelada') return 'cancelada';
  if (membresia.estado === 'reemplazada') return 'reemplazada';
  if (membresia.estado === 'vencida' || membresia.fechaFin < hoy) return 'vencida';
  if (membresia.fechaInicio > hoy) return 'programada';
  if (diferenciaDias(hoy, membresia.fechaFin) <= DIAS_AVISO_VENCIMIENTO) return 'por_vencer';
  return 'vigente';
}
