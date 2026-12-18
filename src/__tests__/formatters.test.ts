import {
  duracionLegible,
  formatearFechaCorta,
  formatearMoneda,
  formatearTelefono,
  simboloMoneda,
} from '@/presentation/utils/formatters';

describe('formateadores', () => {
  test('duracionLegible nombra las duraciones frecuentes', () => {
    expect(duracionLegible(1)).toBe('1 día');
    expect(duracionLegible(7)).toBe('Semanal');
    expect(duracionLegible(15)).toBe('Quincenal');
    expect(duracionLegible(30)).toBe('1 mes');
    expect(duracionLegible(90)).toBe('3 meses');
    expect(duracionLegible(180)).toBe('6 meses');
    expect(duracionLegible(365)).toBe('1 año');
    expect(duracionLegible(10)).toBe('10 días');
  });

  test('formatearTelefono admite teléfono vacío', () => {
    expect(formatearTelefono(null)).toBe('Sin teléfono');
    expect(formatearTelefono('4771234567')).toBe('477 123 4567');
  });

  test('formatea moneda y fechas cortas', () => {
    expect(formatearMoneda(450)).toBe('$450');
    expect(formatearMoneda(1200)).toBe('$1,200');
    expect(formatearMoneda(99.5)).toBe('$99.50');
    expect(formatearFechaCorta('2026-12-17')).toBe('17 dic');
  });

  test('formatearMoneda usa el símbolo de cada moneda', () => {
    expect(formatearMoneda(450, 'USD')).toBe('$450');
    expect(formatearMoneda(450, 'VES')).toBe('Bs. 450');
    expect(formatearMoneda(1200.5, 'VES')).toBe('Bs. 1,200.50');
    expect(simboloMoneda('USD')).toBe('$');
    expect(simboloMoneda('VES')).toBe('Bs.');
  });
});
