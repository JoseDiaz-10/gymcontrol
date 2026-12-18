import type { Moneda } from '@/domain/entities/Plan';
import { parsearFechaISO, type FechaISO } from '@/domain/utils/fecha';
import { colors } from '@/presentation/theme/tokens';

const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

const MESES_LARGOS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const DIAS_SEMANA = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
];

const DIAS_CORTOS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

export function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Símbolo corto de cada moneda: `$` para dólares y `Bs.` para bolívares. */
export function simboloMoneda(moneda: Moneda): string {
  return moneda === 'VES' ? 'Bs.' : '$';
}

export function formatearMoneda(monto: number, moneda: Moneda = 'USD'): string {
  const redondeado = Math.round(monto * 100) / 100;
  const [enteros, decimales] = redondeado.toFixed(2).split('.');
  const conMiles = enteros.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const cifra = decimales === '00' ? conMiles : `${conMiles}.${decimales}`;
  return moneda === 'VES' ? `Bs. ${cifra}` : `$${cifra}`;
}

export function formatearFechaCorta(fecha: FechaISO, anioReferencia?: number): string {
  const date = parsearFechaISO(fecha);
  const base = `${date.getDate()} ${MESES_CORTOS[date.getMonth()]}`;
  if (anioReferencia !== undefined && date.getFullYear() !== anioReferencia) {
    return `${base} ${date.getFullYear()}`;
  }
  return base;
}

export function formatearFechaLarga(fecha: FechaISO): string {
  const date = parsearFechaISO(fecha);
  return `${DIAS_SEMANA[date.getDay()]}, ${date.getDate()} de ${MESES_LARGOS[date.getMonth()]}`;
}

export function formatearFechaNumerica(fecha: FechaISO): string {
  const date = parsearFechaISO(fecha);
  const dia = String(date.getDate()).padStart(2, '0');
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${date.getFullYear()}`;
}

export function formatearHora(fechaHora: string): string {
  return fechaHora.slice(11, 16);
}

export function inicialDiaSemana(fecha: FechaISO): string {
  return DIAS_CORTOS[parsearFechaISO(fecha).getDay()];
}

export function duracionLegible(dias: number): string {
  if (dias === 1) return '1 día';
  if (dias === 7) return 'Semanal';
  if (dias === 15) return 'Quincenal';
  if (dias === 30) return '1 mes';
  if (dias === 90) return '3 meses';
  if (dias === 180) return '6 meses';
  if (dias === 365) return '1 año';
  return `${dias} días`;
}

export function formatearTelefono(telefono: string | null): string {
  if (!telefono) return 'Sin teléfono';
  if (telefono.length === 10) {
    return `${telefono.slice(0, 3)} ${telefono.slice(3, 6)} ${telefono.slice(6)}`;
  }
  if (telefono.length === 12 && telefono.startsWith('52')) {
    return `+52 ${telefono.slice(2, 5)} ${telefono.slice(5, 8)} ${telefono.slice(8)}`;
  }
  return telefono;
}

export function iniciales(nombre: string, apellidos: string): string {
  return `${nombre.trim().charAt(0)}${apellidos.trim().charAt(0)}`.toUpperCase();
}

export function colorDeNombre(nombre: string): string {
  let hash = 0;
  for (let i = 0; i < nombre.length; i++) {
    hash = (hash * 31 + nombre.charCodeAt(i)) | 0;
  }
  const paleta = [colors.accent, colors.orange, colors.info, colors.violet, colors.pink, colors.warning];
  return paleta[Math.abs(hash) % paleta.length];
}

export function saludoSegunHora(fecha: Date): string {
  const hora = fecha.getHours();
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export function textoDiasRestantes(dias: number): string {
  if (dias === 0) return 'Vence hoy';
  if (dias === 1) return 'Vence mañana';
  if (dias > 1) return `Vence en ${dias} días`;
  if (dias === -1) return 'Venció ayer';
  return `Venció hace ${Math.abs(dias)} días`;
}

export function edadDesde(fechaNacimiento: FechaISO, hoy: Date = new Date()): number {
  const nacimiento = parsearFechaISO(fechaNacimiento);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const mesActual = hoy.getMonth() - nacimiento.getMonth();
  if (mesActual < 0 || (mesActual === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
  return edad;
}
