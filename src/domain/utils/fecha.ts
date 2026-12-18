export type FechaISO = string;

const MS_POR_DIA = 86_400_000;

export function aFechaISO(fecha: Date): FechaISO {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function parsearFechaISO(fecha: FechaISO): Date {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

export function hoyISO(ahora: Date = new Date()): FechaISO {
  return aFechaISO(ahora);
}

export function sumarDias(fecha: FechaISO, dias: number): FechaISO {
  const resultado = parsearFechaISO(fecha);
  resultado.setDate(resultado.getDate() + dias);
  return aFechaISO(resultado);
}

export function diferenciaDias(desde: FechaISO, hasta: FechaISO): number {
  const diferencia = parsearFechaISO(hasta).getTime() - parsearFechaISO(desde).getTime();
  return Math.round(diferencia / MS_POR_DIA);
}

export function esFechaISOValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  return aFechaISO(parsearFechaISO(valor)) === valor;
}

export function parsearFechaUsuario(texto: string): FechaISO | null {
  const limpio = texto.trim();
  if (esFechaISOValida(limpio)) return limpio;
  const coincidencia = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(limpio);
  if (!coincidencia) return null;
  const [, dia, mes, anio] = coincidencia;
  const iso = `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
  return esFechaISOValida(iso) ? iso : null;
}

export function fechaAFormulario(fecha: FechaISO | null): string {
  if (!fecha) return '';
  const [anio, mes, dia] = fecha.split('-');
  return `${dia}/${mes}/${anio}`;
}

export function fechaHoraLocal(fecha: Date): string {
  const horas = String(fecha.getHours()).padStart(2, '0');
  const minutos = String(fecha.getMinutes()).padStart(2, '0');
  const segundos = String(fecha.getSeconds()).padStart(2, '0');
  return `${aFechaISO(fecha)}T${horas}:${minutos}:${segundos}`;
}

export function primerDiaDelMes(fecha: Date = new Date()): FechaISO {
  return aFechaISO(new Date(fecha.getFullYear(), fecha.getMonth(), 1));
}

export function ultimoDiaDelMes(fecha: Date = new Date()): FechaISO {
  return aFechaISO(new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0));
}
