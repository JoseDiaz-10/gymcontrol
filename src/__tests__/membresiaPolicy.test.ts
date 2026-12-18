import { calcularAsignacion } from '@/domain/services/membresiaPolicy';

const HOY = '2026-06-15';
const PLAN_MENSUAL = { id: 1, duracionDias: 30 };
const PLAN_TRIMESTRAL = { id: 2, duracionDias: 90 };

describe('calcularAsignacion', () => {
  test('crea una membresía nueva cuando no hay activas', () => {
    expect(calcularAsignacion(PLAN_MENSUAL, [], HOY)).toEqual({
      modo: 'nueva',
      fechaInicio: '2026-06-15',
      fechaFin: '2026-07-14',
      reemplazarIds: [],
    });
  });

  test('renueva el mismo plan a continuación del fin más lejano', () => {
    const vigente = {
      id: 10,
      planId: 1,
      fechaInicio: '2026-06-01',
      fechaFin: '2026-06-30',
      estado: 'activa' as const,
    };
    expect(calcularAsignacion(PLAN_MENSUAL, [vigente], HOY)).toEqual({
      modo: 'renovacion',
      fechaInicio: '2026-07-01',
      fechaFin: '2026-07-30',
      reemplazarIds: [],
    });

    const programada = {
      id: 11,
      planId: 1,
      fechaInicio: '2026-07-01',
      fechaFin: '2026-07-30',
      estado: 'activa' as const,
    };
    expect(calcularAsignacion(PLAN_MENSUAL, [vigente, programada], HOY)).toEqual({
      modo: 'renovacion',
      fechaInicio: '2026-07-31',
      fechaFin: '2026-08-29',
      reemplazarIds: [],
    });
  });

  test('cambia de plan reemplazando las activas y empezando hoy', () => {
    const vigente = {
      id: 10,
      planId: 1,
      fechaInicio: '2026-06-01',
      fechaFin: '2026-06-30',
      estado: 'activa' as const,
    };
    const programada = {
      id: 11,
      planId: 1,
      fechaInicio: '2026-07-01',
      fechaFin: '2026-07-30',
      estado: 'activa' as const,
    };
    expect(calcularAsignacion(PLAN_TRIMESTRAL, [vigente, programada], HOY)).toEqual({
      modo: 'cambio',
      fechaInicio: '2026-06-15',
      fechaFin: '2026-09-12',
      reemplazarIds: [10, 11],
    });
  });

  test('considera nueva si la membresía activa ya venció', () => {
    const vencida = {
      id: 10,
      planId: 1,
      fechaInicio: '2026-05-01',
      fechaFin: '2026-05-30',
      estado: 'activa' as const,
    };
    expect(calcularAsignacion(PLAN_MENSUAL, [vencida], HOY)).toEqual({
      modo: 'nueva',
      fechaInicio: '2026-06-15',
      fechaFin: '2026-07-14',
      reemplazarIds: [10],
    });
  });
});
