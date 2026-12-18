import { DatabaseSync } from 'node:sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';

type Parametro = string | number | null;

function normalizarParametros(params: unknown[]): Parametro[] {
  if (params.length === 1 && Array.isArray(params[0])) {
    return params[0] as Parametro[];
  }
  return params as Parametro[];
}

/**
 * Adaptador de `node:sqlite` con la forma asíncrona que usan los repositorios
 * de expo-sqlite. Solo para pruebas de integración en Node/Jest.
 */
export function crearBaseDatosEnMemoria(): SQLiteDatabase {
  const db = new DatabaseSync(':memory:');

  const adaptador = {
    async execAsync(sql: string): Promise<void> {
      db.exec(sql);
    },
    async runAsync(sql: string, ...params: unknown[]) {
      const resultado = db.prepare(sql).run(...normalizarParametros(params));
      return {
        changes: Number(resultado.changes),
        lastInsertRowId: Number(resultado.lastInsertRowid),
      };
    },
    async getFirstAsync<T>(sql: string, ...params: unknown[]): Promise<T | null> {
      const fila = db.prepare(sql).get(...normalizarParametros(params));
      return (fila as T | undefined) ?? null;
    },
    async getAllAsync<T>(sql: string, ...params: unknown[]): Promise<T[]> {
      return db.prepare(sql).all(...normalizarParametros(params)) as T[];
    },
    async withTransactionAsync(task: () => Promise<void>): Promise<void> {
      db.exec('BEGIN');
      try {
        await task();
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };

  return adaptador as unknown as SQLiteDatabase;
}
