import type { Membresia } from '../entities/Membresia';
import { esMembresiaVigente } from '../entities/Membresia';
import type { Plan } from '../entities/Plan';
import type { FechaISO } from '../utils/fecha';
import { sumarDias } from '../utils/fecha';

export type ModoAsignacion = 'nueva' | 'renovacion' | 'cambio';

export interface AsignacionCalculada {
  modo: ModoAsignacion;
  fechaInicio: FechaISO;
  fechaFin: FechaISO;
  reemplazarIds: number[];
}

type MembresiaActiva = Pick<Membresia, 'id' | 'planId' | 'fechaInicio' | 'fechaFin' | 'estado'>;

/**
 * Decide cómo se asigna un plan:
 * - nueva: el cliente no tiene membresía vigente hoy; empieza hoy y reemplaza activas futuras.
 * - renovacion: mismo plan vigente; la nueva membresía arranca al día siguiente del fin más lejano.
 * - cambio: plan distinto al vigente; reemplaza las activas y empieza hoy.
 */
export function calcularAsignacion(
  plan: Pick<Plan, 'id' | 'duracionDias'>,
  activas: MembresiaActiva[],
  hoy: FechaISO,
): AsignacionCalculada {
  const vigentes = activas
    .filter((membresia) => esMembresiaVigente(membresia, hoy))
    .sort((a, b) => b.fechaFin.localeCompare(a.fechaFin));
  const vigente = vigentes[0];

  if (!vigente) {
    return {
      modo: 'nueva',
      fechaInicio: hoy,
      fechaFin: sumarDias(hoy, plan.duracionDias - 1),
      reemplazarIds: activas.map((membresia) => membresia.id),
    };
  }

  if (vigente.planId === plan.id) {
    const finMasLejano = activas.reduce(
      (maximo, membresia) => (membresia.fechaFin > maximo ? membresia.fechaFin : maximo),
      vigente.fechaFin,
    );
    const fechaInicio = sumarDias(finMasLejano, 1);
    return {
      modo: 'renovacion',
      fechaInicio,
      fechaFin: sumarDias(fechaInicio, plan.duracionDias - 1),
      reemplazarIds: [],
    };
  }

  return {
    modo: 'cambio',
    fechaInicio: hoy,
    fechaFin: sumarDias(hoy, plan.duracionDias - 1),
    reemplazarIds: activas.map((membresia) => membresia.id),
  };
}
