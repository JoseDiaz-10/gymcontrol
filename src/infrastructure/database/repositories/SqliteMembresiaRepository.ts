import type { SQLiteDatabase } from 'expo-sqlite';

import type {
  DatosNuevaMembresia,
  EstadoMembresia,
  Membresia,
  MembresiaDetalle,
  VencimientoDetalle,
} from '@/domain/entities/Membresia';
import type { MembresiaRepository } from '@/domain/repositories/MembresiaRepository';
import type { IngresosPorMoneda, Moneda } from '@/domain/entities/Plan';
import type { FechaISO } from '@/domain/utils/fecha';
import { sumarDias } from '@/domain/utils/fecha';
import {
  mapearMembresiaDetalle,
  mapearVencimiento,
  type FilaMembresiaDetalle,
  type FilaVencimiento,
} from './mapeo';

const CONSULTA_DETALLE = `
  SELECT m.*, p.nombre AS plan_nombre, p.color AS plan_color, p.moneda AS plan_moneda,
         p.duracion_dias AS plan_duracion_dias
  FROM membresias m
  JOIN planes p ON p.id = m.plan_id
`;

export class SqliteMembresiaRepository implements MembresiaRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async crear(datos: DatosNuevaMembresia, creadoEn: string): Promise<Membresia> {
    const resultado = await this.db.runAsync(
      `INSERT INTO membresias (cliente_id, plan_id, fecha_inicio, fecha_fin, precio_pagado, estado, creado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      datos.clienteId,
      datos.planId,
      datos.fechaInicio,
      datos.fechaFin,
      datos.precioPagado,
      datos.estado,
      creadoEn,
    );
    return { id: resultado.lastInsertRowId, ...datos, creadoEn };
  }

  async obtenerPorId(id: number): Promise<MembresiaDetalle | null> {
    const fila = await this.db.getFirstAsync<FilaMembresiaDetalle>(
      `${CONSULTA_DETALLE} WHERE m.id = ?`,
      id,
    );
    return fila ? mapearMembresiaDetalle(fila) : null;
  }

  async listarActivasPorCliente(clienteId: number): Promise<MembresiaDetalle[]> {
    const filas = await this.db.getAllAsync<FilaMembresiaDetalle>(
      `${CONSULTA_DETALLE}
       WHERE m.cliente_id = ? AND m.estado = 'activa'
       ORDER BY m.fecha_inicio ASC, m.id ASC`,
      clienteId,
    );
    return filas.map(mapearMembresiaDetalle);
  }

  async listarPorCliente(clienteId: number): Promise<MembresiaDetalle[]> {
    const filas = await this.db.getAllAsync<FilaMembresiaDetalle>(
      `${CONSULTA_DETALLE}
       WHERE m.cliente_id = ?
       ORDER BY m.fecha_inicio DESC, m.id DESC`,
      clienteId,
    );
    return filas.map(mapearMembresiaDetalle);
  }

  async marcarEstado(id: number, estado: EstadoMembresia): Promise<void> {
    await this.db.runAsync('UPDATE membresias SET estado = ? WHERE id = ?', estado, id);
  }

  async listarProximosVencimientos(
    hoy: FechaISO,
    diasAviso: number,
    limite: number,
  ): Promise<VencimientoDetalle[]> {
    const filas = await this.db.getAllAsync<FilaVencimiento>(
      `SELECT m.*, p.nombre AS plan_nombre, p.color AS plan_color,
              p.moneda AS plan_moneda, p.duracion_dias AS plan_duracion_dias,
              c.nombre AS cliente_nombre, c.apellidos AS cliente_apellidos,
              c.telefono AS cliente_telefono
       FROM membresias m
       JOIN planes p ON p.id = m.plan_id
       JOIN clientes c ON c.id = m.cliente_id
       WHERE m.estado = 'activa'
         AND m.fecha_inicio <= ? AND m.fecha_fin >= ? AND m.fecha_fin <= ?
       ORDER BY m.fecha_fin ASC, c.nombre COLLATE NOCASE ASC
       LIMIT ?`,
      hoy,
      hoy,
      sumarDias(hoy, diasAviso),
      limite,
    );
    return filas.map(mapearVencimiento);
  }

  async ingresosEntre(desde: FechaISO, hasta: FechaISO): Promise<IngresosPorMoneda> {
    const filas = await this.db.getAllAsync<{ moneda: Moneda; total: number }>(
      `SELECT p.moneda AS moneda, COALESCE(SUM(m.precio_pagado), 0) AS total
       FROM membresias m
       JOIN planes p ON p.id = m.plan_id
       WHERE m.estado IN ('activa', 'vencida')
         AND substr(m.creado_en, 1, 10) BETWEEN ? AND ?
       GROUP BY p.moneda`,
      desde,
      hasta,
    );
    return {
      usd: filas.find((fila) => fila.moneda === 'USD')?.total ?? 0,
      bs: filas.find((fila) => fila.moneda === 'VES')?.total ?? 0,
    };
  }
}
