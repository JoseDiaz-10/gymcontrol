import {
  diferenciaDias,
  esFechaISOValida,
  fechaAFormulario,
  fechaHoraLocal,
  parsearFechaUsuario,
  primerDiaDelMes,
  sumarDias,
  ultimoDiaDelMes,
} from '@/domain/utils/fecha';

describe('utilidades de fecha', () => {
  test('sumarDias cruza meses y años', () => {
    expect(sumarDias('2026-12-20', 15)).toBe('2027-01-04');
    expect(sumarDias('2026-03-01', -1)).toBe('2026-02-28');
    expect(sumarDias('2026-06-15', 0)).toBe('2026-06-15');
  });

  test('diferenciaDias cuenta días de calendario', () => {
    expect(diferenciaDias('2026-06-15', '2026-06-30')).toBe(15);
    expect(diferenciaDias('2026-06-15', '2026-06-15')).toBe(0);
    expect(diferenciaDias('2026-06-15', '2026-06-10')).toBe(-5);
  });

  test('valida fechas ISO reales', () => {
    expect(esFechaISOValida('2026-02-28')).toBe(true);
    expect(esFechaISOValida('2026-02-30')).toBe(false);
    expect(esFechaISOValida('15/06/2026')).toBe(false);
  });

  test('interpreta fechas escritas por el usuario', () => {
    expect(parsearFechaUsuario('12/04/1996')).toBe('1996-04-12');
    expect(parsearFechaUsuario('1/2/2000')).toBe('2000-02-01');
    expect(parsearFechaUsuario('1996-04-12')).toBe('1996-04-12');
    expect(parsearFechaUsuario('31/02/2000')).toBeNull();
    expect(parsearFechaUsuario('texto')).toBeNull();
  });

  test('formatea fechas y calcula límites del mes', () => {
    expect(fechaAFormulario('1996-04-12')).toBe('12/04/1996');
    expect(fechaAFormulario(null)).toBe('');

    const fecha = new Date(2026, 5, 15, 8, 5, 9);
    expect(fechaHoraLocal(fecha)).toBe('2026-06-15T08:05:09');
    expect(primerDiaDelMes(fecha)).toBe('2026-06-01');
    expect(ultimoDiaDelMes(fecha)).toBe('2026-06-30');
  });
});
