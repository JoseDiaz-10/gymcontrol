export type ErroresPorCampo = Record<string, string>;

export class ErrorValidacion extends Error {
  readonly errores: ErroresPorCampo;

  constructor(errores: ErroresPorCampo, mensaje = 'Los datos ingresados no son válidos.') {
    super(mensaje);
    this.name = 'ErrorValidacion';
    this.errores = errores;
  }
}

export class ErrorNoEncontrado extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorNoEncontrado';
  }
}

export class ErrorReglaNegocio extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorReglaNegocio';
  }
}
