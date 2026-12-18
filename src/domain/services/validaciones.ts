import type { DatosCliente } from '../entities/Cliente';
import type { DatosPlan } from '../entities/Plan';
import type { ErroresPorCampo } from '../utils/errores';
import { esFechaISOValida, hoyISO } from '../utils/fecha';

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function normalizarTelefono(telefono: string): string {
  return telefono.replace(/\D/g, '');
}

export function normalizarDatosCliente(datos: DatosCliente): DatosCliente {
  const telefono = datos.telefono ? normalizarTelefono(datos.telefono) : '';
  return {
    nombre: datos.nombre.trim().replace(/\s+/g, ' '),
    apellidos: datos.apellidos.trim().replace(/\s+/g, ' '),
    telefono: telefono || null,
    email: datos.email?.trim().toLowerCase() || null,
    fechaNacimiento: datos.fechaNacimiento || null,
    contactoEmergencia: datos.contactoEmergencia?.trim() || null,
    notas: datos.notas?.trim() || null,
  };
}

export function validarDatosCliente(datos: DatosCliente, hoy: string = hoyISO()): ErroresPorCampo {
  const errores: ErroresPorCampo = {};
  const nombre = datos.nombre.trim();
  const apellidos = datos.apellidos.trim();

  if (nombre.length < 2) errores.nombre = 'Ingresa el nombre (mínimo 2 caracteres).';
  else if (nombre.length > 60) errores.nombre = 'El nombre es demasiado largo.';

  if (apellidos.length < 2) errores.apellidos = 'Ingresa los apellidos.';
  else if (apellidos.length > 60) errores.apellidos = 'Los apellidos son demasiado largos.';

  const telefono = datos.telefono ? normalizarTelefono(datos.telefono) : '';
  if (datos.telefono && !telefono) {
    errores.telefono = 'Ingresa un teléfono válido.';
  } else if (telefono && (telefono.length < 10 || telefono.length > 15)) {
    errores.telefono = 'El teléfono debe tener entre 10 y 15 dígitos.';
  }

  if (datos.email && !REGEX_EMAIL.test(datos.email.trim())) {
    errores.email = 'Ingresa un correo válido.';
  }

  if (datos.fechaNacimiento) {
    if (!esFechaISOValida(datos.fechaNacimiento)) errores.fechaNacimiento = 'La fecha no es válida.';
    else if (datos.fechaNacimiento > hoy) {
      errores.fechaNacimiento = 'La fecha de nacimiento no puede ser futura.';
    }
  }

  if (datos.notas && datos.notas.length > 500) {
    errores.notas = 'Las notas no pueden superar 500 caracteres.';
  }

  return errores;
}

export function normalizarDatosPlan(datos: DatosPlan): DatosPlan {
  return {
    ...datos,
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion?.trim() || null,
    color: datos.color.toUpperCase(),
  };
}

export function validarDatosPlan(datos: DatosPlan): ErroresPorCampo {
  const errores: ErroresPorCampo = {};

  if (datos.nombre.trim().length < 2) errores.nombre = 'Ingresa el nombre del plan.';
  else if (datos.nombre.trim().length > 50) errores.nombre = 'El nombre es demasiado largo.';

  if (!Number.isFinite(datos.precio) || datos.precio < 0) {
    errores.precio = 'El precio debe ser mayor o igual a 0.';
  } else if (datos.precio > 1_000_000) {
    errores.precio = 'El precio es demasiado alto.';
  }

  if (!Number.isInteger(datos.duracionDias) || datos.duracionDias <= 0) {
    errores.duracionDias = 'La duración debe ser de al menos 1 día.';
  } else if (datos.duracionDias > 3650) {
    errores.duracionDias = 'La duración máxima es de 3650 días.';
  }

  if (datos.moneda !== 'USD' && datos.moneda !== 'VES') {
    errores.moneda = 'Selecciona una moneda válida.';
  }

  if (!REGEX_COLOR.test(datos.color)) errores.color = 'Selecciona un color válido.';

  if (datos.descripcion && datos.descripcion.length > 200) {
    errores.descripcion = 'La descripción no puede superar 200 caracteres.';
  }

  return errores;
}
