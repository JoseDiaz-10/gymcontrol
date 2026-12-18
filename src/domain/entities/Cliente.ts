import type { FechaISO } from '../utils/fecha';
import type { MembresiaDetalle } from './Membresia';

export interface Cliente {
  id: number;
  nombre: string;
  apellidos: string;
  telefono: string | null;
  email: string | null;
  fechaNacimiento: FechaISO | null;
  contactoEmergencia: string | null;
  notas: string | null;
  creadoEn: string;
}

export interface DatosCliente {
  nombre: string;
  apellidos: string;
  telefono: string | null;
  email: string | null;
  fechaNacimiento: FechaISO | null;
  contactoEmergencia: string | null;
  notas: string | null;
}

export interface ClienteResumen extends Cliente {
  membresiaVigente: MembresiaDetalle | null;
  proximaMembresia: MembresiaDetalle | null;
}

export function nombreCompleto(cliente: Pick<Cliente, 'nombre' | 'apellidos'>): string {
  return `${cliente.nombre} ${cliente.apellidos}`.trim();
}
