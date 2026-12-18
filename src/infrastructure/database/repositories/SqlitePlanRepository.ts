import type { SQLiteDatabase } from 'expo-sqlite';

import type { DatosPlan, Plan, PlanConSocios } from '@/domain/entities/Plan';
import type { PlanRepository } from '@/domain/repositories/PlanRepository';
import type { FechaISO } from '@/domain/utils/fecha';
import { ErrorNoEncontrado } from '@/domain/utils/errores';
import {
  mapearPlan,
  mapearPlanConSocios,
  type FilaPlan,
  type FilaPlanConSocios,
} from './mapeo';

export class SqlitePlanRepository implements PlanRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async crear(datos: DatosPlan, creadoEn: string): Promise<Plan> {
    const resultado = await this.db.runAsync(
      `INSERT INTO planes (nombre, descripcion, precio, moneda, duracion_dias, color, activo, creado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      datos.nombre,
      datos.descripcion,
      datos.precio,
      datos.moneda,
      datos.duracionDias,
      datos.color,
      datos.activo ? 1 : 0,
      creadoEn,
    );
    return { id: resultado.lastInsertRowId, ...datos, creadoEn };
  }

  async actualizar(id: number, datos: DatosPlan): Promise<Plan> {
    const resultado = await this.db.runAsync(
      `UPDATE planes
       SET nombre = ?, descripcion = ?, precio = ?, moneda = ?, duracion_dias = ?, color = ?, activo = ?
       WHERE id = ?`,
      datos.nombre,
      datos.descripcion,
      datos.precio,
      datos.moneda,
      datos.duracionDias,
      datos.color,
      datos.activo ? 1 : 0,
      id,
    );
    if (resultado.changes === 0) throw new ErrorNoEncontrado('El plan no existe.');

    const actualizado = await this.obtenerPorId(id);
    if (!actualizado) throw new ErrorNoEncontrado('El plan no existe.');
    return actualizado;
  }

  async obtenerPorId(id: number): Promise<Plan | null> {
    const fila = await this.db.getFirstAsync<FilaPlan>('SELECT * FROM planes WHERE id = ?', id);
    return fila ? mapearPlan(fila) : null;
  }

  async listar(hoy: FechaISO, incluirInactivos: boolean): Promise<PlanConSocios[]> {
    const filtro = incluirInactivos ? '' : 'WHERE p.activo = 1';
    const filas = await this.db.getAllAsync<FilaPlanConSocios>(
      `SELECT p.*,
        (SELECT COUNT(*) FROM membresias m
         WHERE m.plan_id = p.id AND m.estado = 'activa'
           AND m.fecha_inicio <= ? AND m.fecha_fin >= ?) AS socios_vigentes
       FROM planes p
       ${filtro}
       ORDER BY p.precio ASC, p.duracion_dias ASC`,
      hoy,
      hoy,
    );
    return filas.map(mapearPlanConSocios);
  }

  async contarMembresias(planId: number): Promise<number> {
    const fila = await this.db.getFirstAsync<{ total: number }>(
      'SELECT COUNT(*) AS total FROM membresias WHERE plan_id = ?',
      planId,
    );
    return fila?.total ?? 0;
  }

  async eliminar(id: number): Promise<void> {
    await this.db.runAsync('DELETE FROM planes WHERE id = ?', id);
  }
}
