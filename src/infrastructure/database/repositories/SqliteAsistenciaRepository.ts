import type { SQLiteDatabase } from 'expo-sqlite';

import type {
  Asistencia,
  AsistenciaDetalle,
  DatosNuevaAsistencia,
} from '@/domain/entities/Asistencia';
import type { AsistenciaRepository } from '@/domain/repositories/AsistenciaRepository';
import type { FechaISO } from '@/domain/utils/fecha';
import {
  mapearAsistencia,
  mapearAsistenciaDetalle,
  type FilaAsistencia,
  type FilaAsistenciaDetalle,
} from './mapeo';

export class SqliteAsistenciaRepository implements AsistenciaRepository {
  constructor(private readonly db: SQLiteDatabase) {}

  async crear(datos: DatosNuevaAsistencia, creadoEn: string): Promise<Asistencia> {
    const resultado = await this.db.runAsync(
      `INSERT INTO asistencias (cliente_id, fecha_hora_entrada, fecha_hora_salida, fecha, creado_en)
       VALUES (?, ?, NULL, ?, ?)`,
      datos.clienteId,
      datos.fechaHoraEntrada,
      datos.fecha,
      creadoEn,
    );
    return {
      id: resultado.lastInsertRowId,
      ...datos,
      fechaHoraSalida: null,
      creadoEn,
    };
  }

  async obtenerAbierta(clienteId: number, fecha: FechaISO): Promise<Asistencia | null> {
    const fila = await this.db.getFirstAsync<FilaAsistencia>(
      `SELECT * FROM asistencias
       WHERE cliente_id = ? AND fecha = ? AND fecha_hora_salida IS NULL
       ORDER BY id DESC
       LIMIT 1`,
      clienteId,
      fecha,
    );
    return fila ? mapearAsistencia(fila) : null;
  }

  async obtenerDelDia(clienteId: number, fecha: FechaISO): Promise<Asistencia | null> {
    const fila = await this.db.getFirstAsync<FilaAsistencia>(
      `SELECT * FROM asistencias
       WHERE cliente_id = ? AND fecha = ?
       ORDER BY id DESC
       LIMIT 1`,
      clienteId,
      fecha,
    );
    return fila ? mapearAsistencia(fila) : null;
  }

  async registrarSalida(id: number, fechaHoraSalida: string): Promise<void> {
    await this.db.runAsync(
      'UPDATE asistencias SET fecha_hora_salida = ? WHERE id = ?',
      fechaHoraSalida,
      id,
    );
  }

  async eliminar(id: number): Promise<void> {
    await this.db.runAsync('DELETE FROM asistencias WHERE id = ?', id);
  }

  async listarPorFecha(fecha: FechaISO): Promise<AsistenciaDetalle[]> {
    const filas = await this.db.getAllAsync<FilaAsistenciaDetalle>(
      `SELECT a.*, c.nombre AS cliente_nombre, c.apellidos AS cliente_apellidos,
              p.nombre AS plan_nombre, p.color AS plan_color
       FROM asistencias a
       JOIN clientes c ON c.id = a.cliente_id
       LEFT JOIN membresias m ON m.id = (
         SELECT m2.id FROM membresias m2
         WHERE m2.cliente_id = a.cliente_id AND m2.estado = 'activa'
           AND m2.fecha_inicio <= a.fecha AND m2.fecha_fin >= a.fecha
         ORDER BY m2.fecha_fin DESC, m2.id DESC
         LIMIT 1
       )
       LEFT JOIN planes p ON p.id = m.plan_id
       WHERE a.fecha = ?
       ORDER BY a.fecha_hora_entrada DESC, a.id DESC`,
      fecha,
    );
    return filas.map(mapearAsistenciaDetalle);
  }

  async listarPorCliente(clienteId: number, limite: number): Promise<Asistencia[]> {
    const filas = await this.db.getAllAsync<FilaAsistencia>(
      `SELECT * FROM asistencias
       WHERE cliente_id = ?
       ORDER BY fecha_hora_entrada DESC, id DESC
       LIMIT ?`,
      clienteId,
      limite,
    );
    return filas.map(mapearAsistencia);
  }

  async contarPorFecha(fecha: FechaISO): Promise<number> {
    const fila = await this.db.getFirstAsync<{ total: number }>(
      'SELECT COUNT(*) AS total FROM asistencias WHERE fecha = ?',
      fecha,
    );
    return fila?.total ?? 0;
  }

  async contarPorRango(desde: FechaISO, hasta: FechaISO): Promise<Record<FechaISO, number>> {
    const filas = await this.db.getAllAsync<{ fecha: FechaISO; total: number }>(
      `SELECT fecha, COUNT(*) AS total
       FROM asistencias
       WHERE fecha BETWEEN ? AND ?
       GROUP BY fecha`,
      desde,
      hasta,
    );
    const conteo: Record<FechaISO, number> = {};
    for (const fila of filas) conteo[fila.fecha] = fila.total;
    return conteo;
  }
}
