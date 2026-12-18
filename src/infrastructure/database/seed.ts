import type { SQLiteDatabase } from 'expo-sqlite';

import type { Moneda } from '@/domain/entities/Plan';
import type { FechaISO } from '@/domain/utils/fecha';
import { fechaHoraLocal, hoyISO, sumarDias } from '@/domain/utils/fecha';

/** Cambia a false si prefieres iniciar la app sin clientes de ejemplo. */
export const SEMBRAR_DATOS_DEMO = true;

interface PlanSemilla {
  nombre: string;
  descripcion: string;
  precio: number;
  moneda: Moneda;
  duracionDias: number;
  color: string;
}

export const PLANES_CORTOS: PlanSemilla[] = [
  {
    nombre: '1 Día',
    descripcion: 'Pase diario para visitantes y personas de paso.',
    precio: 80,
    moneda: 'VES',
    duracionDias: 1,
    color: '#FF5C9A',
  },
  {
    nombre: 'Semanal',
    descripcion: 'Siete días de acceso para probar el gimnasio o entrenar por semana.',
    precio: 180,
    moneda: 'VES',
    duracionDias: 7,
    color: '#5AC8FA',
  },
  {
    nombre: 'Quincenal',
    descripcion: 'Quince días de acceso completo, ideal para medio mes.',
    precio: 320,
    moneda: 'USD',
    duracionDias: 15,
    color: '#FFB020',
  },
];

const PLANES_SEMILLA: PlanSemilla[] = [
  ...PLANES_CORTOS,
  {
    nombre: 'Mensual',
    descripcion: 'Acceso libre a sala de pesas y área funcional durante 30 días.',
    precio: 450,
    moneda: 'USD',
    duracionDias: 30,
    color: '#D4FF3F',
  },
  {
    nombre: 'Trimestral',
    descripcion: 'Tres meses para entrenar con constancia y precio preferente.',
    precio: 1200,
    moneda: 'USD',
    duracionDias: 90,
    color: '#FF8A3D',
  },
  {
    nombre: 'Semestral',
    descripcion: 'Seis meses de acceso completo con seguimiento de progreso.',
    precio: 2100,
    moneda: 'USD',
    duracionDias: 180,
    color: '#4FD1C5',
  },
  {
    nombre: 'Anual',
    descripcion: 'El mejor precio por día: un año completo de entrenamiento.',
    precio: 3600,
    moneda: 'USD',
    duracionDias: 365,
    color: '#B18CFF',
  },
];

interface MembresiaDemo {
  plan: string;
  inicio: FechaISO;
}

interface AsistenciaDemo {
  diasAtras: number;
  entrada: string;
  salida: string | null;
}

interface ClienteDemo {
  nombre: string;
  apellidos: string;
  telefono: string | null;
  email: string | null;
  fechaNacimiento: string | null;
  contactoEmergencia: string | null;
  notas: string | null;
  membresias: MembresiaDemo[];
  asistencias: AsistenciaDemo[];
}

function crearClientesDemo(hoy: FechaISO): ClienteDemo[] {
  return [
    {
      nombre: 'Ana Sofía',
      apellidos: 'Ramírez Torres',
      telefono: '4771234567',
      email: 'ana.ramirez@ejemplo.com',
      fechaNacimiento: '1996-04-12',
      contactoEmergencia: 'Luis Ramírez · 4779876543',
      notas: 'Entrena en horario matutino. Prefiere rutina de fuerza.',
      membresias: [
        { plan: 'Mensual', inicio: hoy },
        { plan: 'Mensual', inicio: sumarDias(hoy, 30) },
      ],
      asistencias: [
        { diasAtras: 0, entrada: '07:10', salida: null },
        { diasAtras: 1, entrada: '07:05', salida: '08:20' },
        { diasAtras: 2, entrada: '18:30', salida: '19:45' },
        { diasAtras: 4, entrada: '07:00', salida: '08:10' },
      ],
    },
    {
      nombre: 'Carlos Eduardo',
      apellidos: 'Méndez Ruiz',
      telefono: '4772345678',
      email: 'carlos.mendez@ejemplo.com',
      fechaNacimiento: '1991-09-03',
      contactoEmergencia: 'Patricia Ruiz · 4778765432',
      notas: null,
      membresias: [{ plan: 'Trimestral', inicio: sumarDias(hoy, -85) }],
      asistencias: [
        { diasAtras: 0, entrada: '08:05', salida: '09:20' },
        { diasAtras: 1, entrada: '08:00', salida: '09:10' },
        { diasAtras: 3, entrada: '08:15', salida: '09:30' },
        { diasAtras: 6, entrada: '08:05', salida: '09:00' },
      ],
    },
    {
      nombre: 'María Fernanda',
      apellidos: 'López García',
      telefono: '4773456789',
      email: 'maria.lopez@ejemplo.com',
      fechaNacimiento: '1998-01-25',
      contactoEmergencia: 'Jorge García · 4777654321',
      notas: 'Lesión previa en rodilla derecha: evitar impacto.',
      membresias: [{ plan: 'Semestral', inicio: hoy }],
      asistencias: [
        { diasAtras: 1, entrada: '09:00', salida: '10:15' },
        { diasAtras: 3, entrada: '17:45', salida: '19:00' },
        { diasAtras: 5, entrada: '09:10', salida: '10:30' },
      ],
    },
    {
      nombre: 'Jorge Antonio',
      apellidos: 'Hernández Silva',
      telefono: '4774567890',
      email: null,
      fechaNacimiento: '1985-06-17',
      contactoEmergencia: 'Rosa Silva · 4776543210',
      notas: null,
      membresias: [{ plan: 'Anual', inicio: sumarDias(hoy, -200) }],
      asistencias: [
        { diasAtras: 2, entrada: '06:30', salida: '07:50' },
        { diasAtras: 4, entrada: '06:40', salida: '08:00' },
        { diasAtras: 6, entrada: '06:35', salida: '07:45' },
      ],
    },
    {
      nombre: 'Lucía Valentina',
      apellidos: 'Morales Díaz',
      telefono: '4775678901',
      email: 'lucia.morales@ejemplo.com',
      fechaNacimiento: '2000-11-08',
      contactoEmergencia: 'Elena Díaz · 4775432109',
      notas: 'Membresía vencida; se le contactó para renovación.',
      membresias: [{ plan: 'Mensual', inicio: sumarDias(hoy, -35) }],
      asistencias: [{ diasAtras: 9, entrada: '07:30', salida: '08:30' }],
    },
    {
      nombre: 'Diego Alejandro',
      apellidos: 'Castro Vega',
      telefono: null,
      email: 'diego.castro@ejemplo.com',
      fechaNacimiento: '1994-02-14',
      contactoEmergencia: null,
      notas: 'Visitó el gimnasio para información. Aún sin plan contratado.',
      membresias: [],
      asistencias: [],
    },
    {
      nombre: 'Paola Andrea',
      apellidos: 'Jiménez Ríos',
      telefono: '4777890123',
      email: 'paola.jimenez@ejemplo.com',
      fechaNacimiento: '1993-07-30',
      contactoEmergencia: 'Sergio Ríos · 4774321098',
      notas: null,
      membresias: [{ plan: 'Mensual', inicio: sumarDias(hoy, -27) }],
      asistencias: [
        { diasAtras: 0, entrada: '09:15', salida: null },
        { diasAtras: 1, entrada: '09:00', salida: '10:20' },
        { diasAtras: 2, entrada: '09:10', salida: '10:30' },
        { diasAtras: 5, entrada: '09:05', salida: '10:15' },
      ],
    },
    {
      nombre: 'Valeria',
      apellidos: 'Ortiz Mendoza',
      telefono: '4778901234',
      email: 'valeria.ortiz@ejemplo.com',
      fechaNacimiento: '1999-03-21',
      contactoEmergencia: 'Hugo Mendoza · 4773210987',
      notas: null,
      membresias: [{ plan: 'Trimestral', inicio: sumarDias(hoy, -10) }],
      asistencias: [
        { diasAtras: 1, entrada: '17:30', salida: '18:45' },
        { diasAtras: 2, entrada: '17:20', salida: '18:40' },
        { diasAtras: 4, entrada: '17:40', salida: '19:00' },
        { diasAtras: 5, entrada: '17:30', salida: '18:50' },
      ],
    },
    {
      nombre: 'Andrés Manuel',
      apellidos: 'Rojas Peña',
      telefono: '4779012345',
      email: null,
      fechaNacimiento: '1988-12-05',
      contactoEmergencia: 'Carla Peña · 4772109876',
      notas: 'Su membresía vence hoy.',
      membresias: [{ plan: 'Mensual', inicio: sumarDias(hoy, -29) }],
      asistencias: [
        { diasAtras: 2, entrada: '19:00', salida: '20:15' },
        { diasAtras: 3, entrada: '19:10', salida: '20:30' },
        { diasAtras: 5, entrada: '19:00', salida: '20:20' },
        { diasAtras: 6, entrada: '19:05', salida: '20:10' },
      ],
    },
  ];
}

async function insertarPlan(db: SQLiteDatabase, plan: PlanSemilla, creadoEn: string): Promise<void> {
  await db.runAsync(
    `INSERT INTO planes (nombre, descripcion, precio, moneda, duracion_dias, color, activo, creado_en)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
    plan.nombre,
    plan.descripcion,
    plan.precio,
    plan.moneda,
    plan.duracionDias,
    plan.color,
    creadoEn,
  );
}

async function sembrarPlanes(db: SQLiteDatabase, ahora: Date): Promise<void> {
  const fila = await db.getFirstAsync<{ total: number }>('SELECT COUNT(*) AS total FROM planes');
  if ((fila?.total ?? 0) > 0) return;

  const creadoEn = fechaHoraLocal(ahora);
  for (const plan of PLANES_SEMILLA) {
    await insertarPlan(db, plan, creadoEn);
  }
}

/** Migración v3: agrega los planes cortos a catálogos que aún no los tienen. */
export async function sembrarPlanesCortosSiFaltan(
  db: SQLiteDatabase,
  ahora: Date = new Date(),
): Promise<void> {
  const creadoEn = fechaHoraLocal(ahora);
  for (const plan of PLANES_CORTOS) {
    const existente = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM planes WHERE nombre = ?',
      plan.nombre,
    );
    if (!existente) await insertarPlan(db, plan, creadoEn);
  }
}

async function marcarDemoSembrada(db: SQLiteDatabase): Promise<void> {
  await db.runAsync("INSERT OR REPLACE INTO meta (clave, valor) VALUES ('seed_demo', '1')");
}

async function sembrarDemo(db: SQLiteDatabase, ahora: Date): Promise<void> {
  const marca = await db.getFirstAsync<{ valor: string }>(
    "SELECT valor FROM meta WHERE clave = 'seed_demo'",
  );
  if (marca) return;

  const fila = await db.getFirstAsync<{ total: number }>('SELECT COUNT(*) AS total FROM clientes');
  if ((fila?.total ?? 0) > 0) {
    await marcarDemoSembrada(db);
    return;
  }

  const planes = await db.getAllAsync<{
    id: number;
    nombre: string;
    duracion_dias: number;
    precio: number;
  }>('SELECT id, nombre, duracion_dias, precio FROM planes');
  const planesPorNombre = new Map(planes.map((plan) => [plan.nombre, plan]));

  const hoy = hoyISO(ahora);
  const creadoEnClientes = fechaHoraLocal(
    new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - 30, 10, 0, 0),
  );

  for (const demo of crearClientesDemo(hoy)) {
    const resultado = await db.runAsync(
      `INSERT INTO clientes (nombre, apellidos, telefono, email, fecha_nacimiento, contacto_emergencia, notas, creado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      demo.nombre,
      demo.apellidos,
      demo.telefono,
      demo.email,
      demo.fechaNacimiento,
      demo.contactoEmergencia,
      demo.notas,
      creadoEnClientes,
    );
    const clienteId = resultado.lastInsertRowId;

    for (const membresia of demo.membresias) {
      const plan = planesPorNombre.get(membresia.plan);
      if (!plan) continue;
      const fechaFin = sumarDias(membresia.inicio, plan.duracion_dias - 1);
      const estado = fechaFin < hoy ? 'vencida' : 'activa';
      await db.runAsync(
        `INSERT INTO membresias (cliente_id, plan_id, fecha_inicio, fecha_fin, precio_pagado, estado, creado_en)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        clienteId,
        plan.id,
        membresia.inicio,
        fechaFin,
        plan.precio,
        estado,
        `${membresia.inicio}T10:00:00`,
      );
    }

    for (const asistencia of demo.asistencias) {
      const fecha = sumarDias(hoy, -asistencia.diasAtras);
      const entrada = `${fecha}T${asistencia.entrada}:00`;
      const salida = asistencia.salida ? `${fecha}T${asistencia.salida}:00` : null;
      await db.runAsync(
        `INSERT INTO asistencias (cliente_id, fecha_hora_entrada, fecha_hora_salida, fecha, creado_en)
         VALUES (?, ?, ?, ?, ?)`,
        clienteId,
        entrada,
        salida,
        fecha,
        entrada,
      );
    }
  }

  await marcarDemoSembrada(db);
}

export async function sembrarDatosIniciales(db: SQLiteDatabase): Promise<void> {
  const ahora = new Date();
  await sembrarPlanes(db, ahora);
  if (SEMBRAR_DATOS_DEMO) await sembrarDemo(db, ahora);
}
