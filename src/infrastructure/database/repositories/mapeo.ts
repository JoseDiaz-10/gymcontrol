import type { Asistencia, AsistenciaDetalle } from '@/domain/entities/Asistencia';
import type { Cliente } from '@/domain/entities/Cliente';
import type {
  EstadoMembresia,
  Membresia,
  MembresiaDetalle,
  VencimientoDetalle,
} from '@/domain/entities/Membresia';
import type { Moneda, Plan, PlanConSocios } from '@/domain/entities/Plan';

export interface FilaCliente {
  id: number;
  nombre: string;
  apellidos: string;
  telefono: string | null;
  email: string | null;
  fecha_nacimiento: string | null;
  contacto_emergencia: string | null;
  notas: string | null;
  creado_en: string;
}

export function mapearCliente(fila: FilaCliente): Cliente {
  return {
    id: fila.id,
    nombre: fila.nombre,
    apellidos: fila.apellidos,
    telefono: fila.telefono,
    email: fila.email,
    fechaNacimiento: fila.fecha_nacimiento,
    contactoEmergencia: fila.contacto_emergencia,
    notas: fila.notas,
    creadoEn: fila.creado_en,
  };
}

export interface FilaPlan {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  moneda: Moneda;
  duracion_dias: number;
  color: string;
  activo: number;
  creado_en: string;
}

export function mapearPlan(fila: FilaPlan): Plan {
  return {
    id: fila.id,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    precio: fila.precio,
    moneda: fila.moneda,
    duracionDias: fila.duracion_dias,
    color: fila.color,
    activo: fila.activo === 1,
    creadoEn: fila.creado_en,
  };
}

export interface FilaPlanConSocios extends FilaPlan {
  socios_vigentes: number;
}

export function mapearPlanConSocios(fila: FilaPlanConSocios): PlanConSocios {
  return { ...mapearPlan(fila), sociosVigentes: fila.socios_vigentes };
}

export interface FilaMembresia {
  id: number;
  cliente_id: number;
  plan_id: number;
  fecha_inicio: string;
  fecha_fin: string;
  precio_pagado: number;
  estado: EstadoMembresia;
  creado_en: string;
}

export function mapearMembresia(fila: FilaMembresia): Membresia {
  return {
    id: fila.id,
    clienteId: fila.cliente_id,
    planId: fila.plan_id,
    fechaInicio: fila.fecha_inicio,
    fechaFin: fila.fecha_fin,
    precioPagado: fila.precio_pagado,
    estado: fila.estado,
    creadoEn: fila.creado_en,
  };
}

export interface FilaMembresiaDetalle extends FilaMembresia {
  plan_nombre: string;
  plan_color: string;
  plan_moneda: Moneda;
  plan_duracion_dias: number;
}

export function mapearMembresiaDetalle(fila: FilaMembresiaDetalle): MembresiaDetalle {
  return {
    ...mapearMembresia(fila),
    planNombre: fila.plan_nombre,
    planColor: fila.plan_color,
    planMoneda: fila.plan_moneda,
    planDuracionDias: fila.plan_duracion_dias,
  };
}

export interface FilaVencimiento extends FilaMembresiaDetalle {
  cliente_nombre: string;
  cliente_apellidos: string;
  cliente_telefono: string | null;
}

export function mapearVencimiento(fila: FilaVencimiento): VencimientoDetalle {
  return {
    ...mapearMembresiaDetalle(fila),
    clienteNombre: fila.cliente_nombre,
    clienteApellidos: fila.cliente_apellidos,
    clienteTelefono: fila.cliente_telefono,
  };
}

export interface FilaAsistencia {
  id: number;
  cliente_id: number;
  fecha_hora_entrada: string;
  fecha_hora_salida: string | null;
  fecha: string;
  creado_en: string;
}

export function mapearAsistencia(fila: FilaAsistencia): Asistencia {
  return {
    id: fila.id,
    clienteId: fila.cliente_id,
    fechaHoraEntrada: fila.fecha_hora_entrada,
    fechaHoraSalida: fila.fecha_hora_salida,
    fecha: fila.fecha,
    creadoEn: fila.creado_en,
  };
}

export interface FilaAsistenciaDetalle extends FilaAsistencia {
  cliente_nombre: string;
  cliente_apellidos: string;
  plan_nombre: string | null;
  plan_color: string | null;
}

export function mapearAsistenciaDetalle(fila: FilaAsistenciaDetalle): AsistenciaDetalle {
  return {
    ...mapearAsistencia(fila),
    clienteNombre: fila.cliente_nombre,
    clienteApellidos: fila.cliente_apellidos,
    planNombre: fila.plan_nombre,
    planColor: fila.plan_color,
  };
}
