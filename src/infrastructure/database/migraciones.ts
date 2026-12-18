import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '@/domain/utils/fecha';
import { ESQUEMA_V1, MIGRACION_V2_TELEFONO_OPCIONAL, MIGRACION_V4_MONEDA_PLANES } from './esquema';
import { sembrarDatosIniciales, sembrarPlanesCortosSiFaltan } from './seed';

export const NOMBRE_BASE_DATOS = 'gymcontrol.db';
const VERSION_ESQUEMA = 4;

export async function inicializarBaseDeDatos(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const resultado = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const versionActual = resultado?.user_version ?? 0;

  if (versionActual < 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(ESQUEMA_V1);
      await db.execAsync('PRAGMA user_version = 1;');
    });
  }

  if (versionActual < 2) {
    // PRAGMA foreign_keys no se puede cambiar dentro de una transacción; se desactiva
    // para reconstruir la tabla sin disparar borrados en cascada.
    await db.execAsync('PRAGMA foreign_keys = OFF;');
    try {
      await db.withTransactionAsync(async () => {
        await db.execAsync(MIGRACION_V2_TELEFONO_OPCIONAL);
        await db.execAsync('PRAGMA user_version = 2;');
      });
    } finally {
      await db.execAsync('PRAGMA foreign_keys = ON;');
    }
  }

  // La columna planes.moneda (v4) debe existir antes de cualquier inserción de planes
  // (seed y migración v3), por eso se asegura aquí por introspección y no por orden de versión.
  const columnasPlanes = await db.getAllAsync<{ name: string }>('PRAGMA table_info(planes)');
  if (!columnasPlanes.some((columna) => columna.name === 'moneda')) {
    await db.execAsync(MIGRACION_V4_MONEDA_PLANES);
  }

  await sembrarDatosIniciales(db);

  if (versionActual < 3) {
    // En bases nuevas el seed ya inserta los planes cortos; en bases existentes se agregan aquí.
    await db.withTransactionAsync(async () => {
      await sembrarPlanesCortosSiFaltan(db);
    });
  }

  if (versionActual < VERSION_ESQUEMA) {
    await db.execAsync(`PRAGMA user_version = ${VERSION_ESQUEMA};`);
  }

  await db.runAsync(
    "UPDATE membresias SET estado = 'vencida' WHERE estado = 'activa' AND fecha_fin < ?",
    hoyISO(),
  );
}
