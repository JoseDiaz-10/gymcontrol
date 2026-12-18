export const ESQUEMA_V1 = `
CREATE TABLE IF NOT EXISTS meta (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS planes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  precio REAL NOT NULL CHECK (precio >= 0),
  moneda TEXT NOT NULL DEFAULT 'USD',
  duracion_dias INTEGER NOT NULL CHECK (duracion_dias > 0),
  color TEXT NOT NULL,
  activo INTEGER NOT NULL DEFAULT 1,
  creado_en TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS clientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  apellidos TEXT NOT NULL,
  telefono TEXT,
  email TEXT,
  fecha_nacimiento TEXT,
  contacto_emergencia TEXT,
  notas TEXT,
  creado_en TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS membresias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  plan_id INTEGER NOT NULL REFERENCES planes(id) ON DELETE RESTRICT,
  fecha_inicio TEXT NOT NULL,
  fecha_fin TEXT NOT NULL,
  precio_pagado REAL NOT NULL CHECK (precio_pagado >= 0),
  estado TEXT NOT NULL DEFAULT 'activa'
    CHECK (estado IN ('activa', 'vencida', 'cancelada', 'reemplazada')),
  creado_en TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_membresias_cliente ON membresias(cliente_id);
CREATE INDEX IF NOT EXISTS idx_membresias_estado ON membresias(estado, fecha_fin);

CREATE TABLE IF NOT EXISTS asistencias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  fecha_hora_entrada TEXT NOT NULL,
  fecha_hora_salida TEXT,
  fecha TEXT NOT NULL,
  creado_en TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_asistencias_fecha ON asistencias(fecha);
CREATE INDEX IF NOT EXISTS idx_asistencias_cliente ON asistencias(cliente_id, fecha_hora_entrada);
`;

/**
 * v2: el teléfono del cliente pasa a ser opcional.
 * SQLite no permite quitar NOT NULL con ALTER TABLE, así que se reconstruye la tabla
 * conservando los datos y los ids. Debe ejecutarse con foreign_keys = OFF.
 */
export const MIGRACION_V2_TELEFONO_OPCIONAL = `
CREATE TABLE clientes_v2 (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  apellidos TEXT NOT NULL,
  telefono TEXT,
  email TEXT,
  fecha_nacimiento TEXT,
  contacto_emergencia TEXT,
  notas TEXT,
  creado_en TEXT NOT NULL
);

INSERT INTO clientes_v2 (id, nombre, apellidos, telefono, email, fecha_nacimiento, contacto_emergencia, notas, creado_en)
  SELECT id, nombre, apellidos, NULLIF(TRIM(telefono), ''), email, fecha_nacimiento, contacto_emergencia, notas, creado_en
  FROM clientes;

DROP TABLE clientes;
ALTER TABLE clientes_v2 RENAME TO clientes;
`;

/**
 * v4: cada plan define su moneda de cobro (USD o VES).
 * Los planes existentes quedan en dólares por defecto.
 */
export const MIGRACION_V4_MONEDA_PLANES = `
ALTER TABLE planes ADD COLUMN moneda TEXT NOT NULL DEFAULT 'USD';
`;
