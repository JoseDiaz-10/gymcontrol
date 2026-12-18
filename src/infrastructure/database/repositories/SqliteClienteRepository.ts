import type { SQLiteDatabase } from 'expo-sqlite';

import type { Cliente, ClienteResumen, DatosCliente } from '@/domain/entities/Cliente';
import type { EstadoMembresia, MembresiaDetalle } from '@/domain/entities/Membresia';
import type { Moneda } from '@/domain/entities/Plan';
import type { ClienteRepository } from '@/domain/repositories/ClienteRepository';
import type { FechaISO } from '@/domain/utils/fecha';
import { mapearCliente, type FilaCliente } from './mapeo';

interface FilaClienteResumen extends FilaCliente {
  mv_id: number | null;
  mv_plan_id: number | null;
  mv_fecha_inicio: string | null;
  mv_fecha_fin: string | null;
  mv_precio_pagado: number | null;
  mv_estado: EstadoMembresia | null;
  mv_creado_en: string | null;
  mv_plan_nombre: string | null;
  mv_plan_color: string | null;
  mv_plan_moneda: Moneda | null;
  mv_plan_duracion: number | null;
  mp_id: number | null;
  mp_plan_id: number | null;
  mp_fecha_inicio: string | null;
  mp_fecha_fin: string | null;
  mp_precio_pagado: number | null;
  mp_estado: EstadoMembresia | null;
  mp_creado_en: string | null;
  mp_plan_nombre: string | null;
  mp_plan_color: string | null;
  mp_plan_moneda: Moneda | null;
  mp_plan_duracion: number | null;
}

const CONSULTA_RESUMEN = `
  SELECT
    c.id, c.nombre, c.apellidos, c.telefono, c.email, c.fecha_nacimiento,
    c.contacto_emergencia, c.notas, c.creado_en,
    mv.id AS mv_id, mv.plan_id AS mv_plan_id, mv.fecha_inicio AS mv_fecha_inicio,
    mv.fecha_fin AS mv_fecha_fin, mv.precio_pagado AS mv_precio_pagado,
    mv.estado AS mv_estado, mv.creado_en AS mv_creado_en,
    pv.nombre AS mv_plan_nombre, pv.color AS mv_plan_color, pv.moneda AS mv_plan_moneda,
    pv.duracion_dias AS mv_plan_duracion,
    mp.id AS mp_id, mp.plan_id AS mp_plan_id, mp.fecha_inicio AS mp_fecha_inicio,
    mp.fecha_fin AS mp_fecha_fin, mp.precio_pagado AS mp_precio_pagado,
    mp.estado AS mp_estado, mp.creado_en AS mp_creado_en,
    pp.nombre AS mp_plan_nombre, pp.color AS mp_plan_color, pp.moneda AS mp_plan_moneda,
    pp.duracion_dias AS mp_plan_duracion
  FROM clientes c
  LEFT JOIN membresias mv ON mv.id = (
    SELECT m.id FROM membresias m
    WHERE m.cliente_id = c.id AND m.estado = 'activa'
      AND m.fecha_inicio <= ? AND m.fecha_fin >= ?
    ORDER BY m.fecha_fin DESC, m.id DESC
    LIMIT 1
  )
  LEFT JOIN planes pv ON pv.id = mv.plan_id
  LEFT JOIN membresias mp ON mp.id = (
    SELECT m.id FROM membresias m
    WHERE m.cliente_id = c.id AND m.estado = 'activa' AND m.fecha_inicio > ?
    ORDER BY m.fecha_inicio ASC, m.id ASC
    LIMIT 1
  )
  LEFT JOIN planes pp ON pp.id = mp.plan_id
  ORDER BY c.nombre COLLATE NOCASE ASC, c.apellidos COLLATE NOCASE ASC
`;

function mapearResumen(fila: FilaClienteResumen): ClienteResumen {
  const membresiaVigente: MembresiaDetalle | null =
    fila.mv_id !== null
      ? {
          id: fila.mv_id,
          clienteId: fila.id,
          planId: fila.mv_plan_id as number,
          fechaInicio: fila.mv_fecha_inicio as string,
          fechaFin: fila.mv_fecha_fin as string,
          precioPagado: fila.mv_precio_pagado as number,
          estado: fila.mv_estado as EstadoMembresia,
          creadoEn: fila.mv_creado_en as string,
          planNombre: fila.mv_plan_nombre as string,
          planColor: fila.mv_plan_color as string,
          planMoneda: (fila.mv_plan_moneda ?? 'USD') as Moneda,
          planDuracionDias: fila.mv_plan_duracion as number,
        }
      : null;

  const proximaMembresia: MembresiaDetalle | null =
    fila.mp_id !== null
      ? {
          id: fila.mp_id,
          clienteId: fila.id,
          planId: fila.mp_plan_id as number,
          fechaInicio: fila.mp_fecha_inicio as string,
          fechaFin: fila.mp_fecha_fin as string,
          precioPagado: fila.mp_precio_pagado as number,
          estado: fila.mp_estado as EstadoMembresia,
          creadoEn: fila.mp_creado_en as string,
          planNombre: fila.mp_plan_nombre as string,
          planColor: fila.mp_plan_color as string,
          planMoneda: (fila.mp_plan_moneda ?? 'USD') as Moneda,
          planDuracionDias: fila.mp_plan_duracion as number,
        }
      : null;

  return { ...mapearCliente(fila), membresiaVigente, proximaMembresia };
}

export class SqliteClienteRepository implements ClienteRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async crear(datos: DatosCliente, creadoEn: string): Promise<Cliente> {
    const resultado = await this.db.runAsync(
      `INSERT INTO clientes (nombre, apellidos, telefono, email, fecha_nacimiento, contacto_emergencia, notas, creado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      datos.nombre,
      datos.apellidos,
      datos.telefono,
      datos.email,
      datos.fechaNacimiento,
      datos.contactoEmergencia,
      datos.notas,
      creadoEn,
    );
    return { id: resultado.lastInsertRowId, ...datos, creadoEn };
  }

  async actualizar(id: number, datos: DatosCliente): Promise<Cliente> {
    const existente = await this.obtenerPorId(id);
    if (!existente) throw new Error('El cliente no existe.');

    await this.db.runAsync(
      `UPDATE clientes
       SET nombre = ?, apellidos = ?, telefono = ?, email = ?, fecha_nacimiento = ?, contacto_emergencia = ?, notas = ?
       WHERE id = ?`,
      datos.nombre,
      datos.apellidos,
      datos.telefono,
      datos.email,
      datos.fechaNacimiento,
      datos.contactoEmergencia,
      datos.notas,
      id,
    );
    return { ...existente, ...datos };
  }

  async obtenerPorId(id: number): Promise<Cliente | null> {
    const fila = await this.db.getFirstAsync<FilaCliente>(
      'SELECT * FROM clientes WHERE id = ?',
      id,
    );
    return fila ? mapearCliente(fila) : null;
  }

  async buscarPorTelefono(telefono: string, excluirId?: number): Promise<Cliente | null> {
    const fila =
      excluirId !== undefined
        ? await this.db.getFirstAsync<FilaCliente>(
            'SELECT * FROM clientes WHERE telefono = ? AND id != ? LIMIT 1',
            telefono,
            excluirId,
          )
        : await this.db.getFirstAsync<FilaCliente>(
            'SELECT * FROM clientes WHERE telefono = ? LIMIT 1',
            telefono,
          );
    return fila ? mapearCliente(fila) : null;
  }

  async listar(hoy: FechaISO): Promise<ClienteResumen[]> {
    const filas = await this.db.getAllAsync<FilaClienteResumen>(CONSULTA_RESUMEN, hoy, hoy, hoy);
    return filas.map(mapearResumen);
  }

  async eliminar(id: number): Promise<void> {
    await this.db.runAsync('DELETE FROM clientes WHERE id = ?', id);
  }
}
