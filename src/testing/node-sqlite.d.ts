declare module 'node:sqlite' {
  interface ResultadoEjecucion {
    changes: number | bigint;
    lastInsertRowid: number | bigint;
  }

  interface Sentencia {
    run(...parametros: unknown[]): ResultadoEjecucion;
    get(...parametros: unknown[]): unknown;
    all(...parametros: unknown[]): unknown[];
  }

  export class DatabaseSync {
    constructor(ruta: string);
    exec(sql: string): void;
    prepare(sql: string): Sentencia;
  }
}
