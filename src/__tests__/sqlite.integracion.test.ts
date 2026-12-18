import type { SQLiteDatabase } from 'expo-sqlite';

import { crearServicios } from '@/di/contenedor';
import { sumarDias } from '@/domain/utils/fecha';
import { ESQUEMA_V1 } from '@/infrastructure/database/esquema';
import { inicializarBaseDeDatos } from '@/infrastructure/database/migraciones';
import { crearBaseDatosEnMemoria } from '@/testing/sqliteEnMemoria';

async function prepararApp(): Promise<{
  db: SQLiteDatabase;
  servicios: ReturnType<typeof crearServicios>;
}> {
  const db = crearBaseDatosEnMemoria();
  await inicializarBaseDeDatos(db);
  return { db, servicios: crearServicios(db) };
}

describe('Integración con SQLite (esquema, seed y repositorios)', () => {
  test('crea el esquema, siembra el catálogo y marca la versión', async () => {
    const db = crearBaseDatosEnMemoria();
    await inicializarBaseDeDatos(db);
    const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    expect(version?.user_version).toBe(4);

    const servicios = crearServicios(db);
    const planes = await servicios.listarPlanes.ejecutar();
    expect(planes.map((plan) => plan.nombre)).toEqual([
      '1 Día',
      'Semanal',
      'Quincenal',
      'Mensual',
      'Trimestral',
      'Semestral',
      'Anual',
    ]);
    expect(planes.every((plan) => plan.activo)).toBe(true);

    const monedas = Object.fromEntries(planes.map((plan) => [plan.nombre, plan.moneda]));
    expect(monedas['1 Día']).toBe('VES');
    expect(monedas['Semanal']).toBe('VES');
    expect(monedas['Mensual']).toBe('USD');

    const clientes = await servicios.listarClientes.ejecutar();
    expect(clientes).toHaveLength(9);
  });

  test('migra una base v1 a la versión actual conservando datos y agregando planes cortos', async () => {
    const db = crearBaseDatosEnMemoria();
    await db.execAsync('PRAGMA foreign_keys = ON;');
    await db.execAsync(ESQUEMA_V1);
    await db.execAsync('PRAGMA user_version = 1;');
    await db.runAsync(
      `INSERT INTO planes (nombre, descripcion, precio, duracion_dias, color, activo, creado_en)
       VALUES ('Mensual', NULL, 450, 30, '#D4FF3F', 1, '2026-01-01T10:00:00')`,
    );
    await db.runAsync(
      `INSERT INTO clientes (nombre, apellidos, telefono, email, fecha_nacimiento, contacto_emergencia, notas, creado_en)
       VALUES ('Cliente', 'Antiguo', '4771234567', NULL, NULL, NULL, NULL, '2026-01-01T10:00:00')`,
    );
    await db.runAsync(
      `INSERT INTO membresias (cliente_id, plan_id, fecha_inicio, fecha_fin, precio_pagado, estado, creado_en)
       VALUES (1, 1, '2026-06-01', '2026-06-30', 450, 'activa', '2026-06-01T10:00:00')`,
    );
    await db.runAsync(
      `INSERT INTO asistencias (cliente_id, fecha_hora_entrada, fecha_hora_salida, fecha, creado_en)
       VALUES (1, '2026-06-15T08:00:00', NULL, '2026-06-15', '2026-06-15T08:00:00')`,
    );

    await inicializarBaseDeDatos(db);

    const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    expect(version?.user_version).toBe(4);

    const servicios = crearServicios(db);
    const clientes = await servicios.listarClientes.ejecutar();
    expect(clientes).toHaveLength(1);
    expect(clientes[0].telefono).toBe('4771234567');

    const planes = await servicios.listarPlanes.ejecutar();
    expect(planes.map((plan) => plan.nombre)).toEqual([
      '1 Día',
      'Semanal',
      'Quincenal',
      'Mensual',
    ]);

    // La migración v4 agrega la moneda: el plan antiguo queda en USD por defecto
    // y los planes cortos insertados por la migración traen la moneda del catálogo.
    const monedasMigradas = Object.fromEntries(planes.map((plan) => [plan.nombre, plan.moneda]));
    expect(monedasMigradas['Mensual']).toBe('USD');
    expect(monedasMigradas['1 Día']).toBe('VES');

    const detalle = await servicios.obtenerCliente.ejecutar(clientes[0].id);
    expect(detalle.historialMembresias).toHaveLength(1);
    expect(detalle.asistencias).toHaveLength(1);

    const sinTelefono = await servicios.crearCliente.ejecutar({
      nombre: 'Nuevo',
      apellidos: 'Sin teléfono',
      telefono: null,
      email: null,
      fechaNacimiento: null,
      contactoEmergencia: null,
      notas: null,
    });
    expect(sinTelefono.telefono).toBeNull();
  });

  test('permite crear clientes sin teléfono', async () => {
    const { servicios } = await prepararApp();

    const primero = await servicios.crearCliente.ejecutar({
      nombre: 'Sofía',
      apellidos: 'Sin Teléfono',
      telefono: null,
      email: null,
      fechaNacimiento: null,
      contactoEmergencia: null,
      notas: null,
    });
    const segundo = await servicios.crearCliente.ejecutar({
      nombre: 'Mateo',
      apellidos: 'Tampoco',
      telefono: '',
      email: null,
      fechaNacimiento: null,
      contactoEmergencia: null,
      notas: null,
    });

    expect(primero.telefono).toBeNull();
    expect(segundo.telefono).toBeNull();

    const encontrados = await servicios.listarClientes.ejecutar({ texto: 'sin teléfono' });
    expect(encontrados.map((cliente) => cliente.nombre)).toEqual(['Sofía']);
  });

  test('el seed demo no se repite aunque se eliminen todos los clientes', async () => {
    const { db, servicios } = await prepararApp();

    for (const cliente of await servicios.listarClientes.ejecutar()) {
      await servicios.eliminarCliente.ejecutar(cliente.id);
    }
    expect(await servicios.listarClientes.ejecutar()).toHaveLength(0);

    await inicializarBaseDeDatos(db);
    expect(await servicios.listarClientes.ejecutar()).toHaveLength(0);
  });

  test('calcula membresía vigente y próxima renovación por cliente', async () => {
    const { servicios } = await prepararApp();
    const clientes = await servicios.listarClientes.ejecutar();

    const ana = clientes.find((cliente) => cliente.nombre === 'Ana Sofía');
    expect(ana?.membresiaVigente?.planNombre).toBe('Mensual');
    expect(ana?.proximaMembresia?.planNombre).toBe('Mensual');
    if (!ana?.membresiaVigente || !ana.proximaMembresia) {
      throw new Error('Ana debería tener membresía vigente y renovación programada.');
    }
    expect(ana.proximaMembresia.fechaInicio).toBe(sumarDias(ana.membresiaVigente.fechaFin, 1));

    const lucia = clientes.find((cliente) => cliente.nombre === 'Lucía Valentina');
    expect(lucia?.membresiaVigente).toBeNull();
    expect(lucia?.proximaMembresia).toBeNull();

    const diego = clientes.find((cliente) => cliente.nombre === 'Diego Alejandro');
    expect(diego?.membresiaVigente).toBeNull();
  });

  test('busca ignorando acentos y filtra por estado', async () => {
    const { servicios } = await prepararApp();

    const maria = await servicios.listarClientes.ejecutar({ texto: 'maria' });
    expect(maria.map((cliente) => cliente.nombre)).toContain('María Fernanda');

    const porVencer = await servicios.listarClientes.ejecutar({ estado: 'por_vencer' });
    expect(porVencer.map((cliente) => cliente.nombre).sort()).toEqual(
      ['Andrés Manuel', 'Carlos Eduardo', 'Paola Andrea'].sort(),
    );

    const sinPlan = await servicios.listarClientes.ejecutar({ estado: 'sin_plan' });
    expect(sinPlan.map((cliente) => cliente.nombre).sort()).toEqual(
      ['Diego Alejandro', 'Lucía Valentina'].sort(),
    );

    const vigentes = await servicios.listarClientes.ejecutar({ estado: 'vigentes' });
    expect(vigentes).toHaveLength(7);
  });

  test('el resumen del panel refleja los datos sembrados', async () => {
    const { servicios } = await prepararApp();

    const resumen = await servicios.obtenerResumenDashboard.ejecutar();

    expect(resumen.totalClientes).toBe(9);
    expect(resumen.clientesVigentes).toBe(7);
    expect(resumen.clientesPorVencer).toBe(3);
    expect(resumen.clientesSinPlan).toBe(2);
    expect(resumen.asistenciasHoy).toBe(3);
    expect(resumen.asistenciasAyer).toBe(5);
    expect(resumen.enGimnasioAhora).toBe(2);
    expect(resumen.planesActivos).toBe(7);
    expect(resumen.ingresosMes.usd).toBeGreaterThanOrEqual(2550);
    expect(resumen.ingresosMes.bs).toBe(0);
    expect(resumen.asistenciasSemana).toHaveLength(7);
    expect(resumen.asistenciasSemana[6].total).toBe(3);
    expect(resumen.proximosVencimientos.map((v) => v.clienteNombre)).toEqual([
      'Andrés Manuel',
      'Paola Andrea',
      'Carlos Eduardo',
    ]);
    expect(resumen.presentes).toHaveLength(2);
  });

  test('registra entrada y salida respetando la vigencia de la membresía', async () => {
    const { servicios } = await prepararApp();
    const clientes = await servicios.listarClientes.ejecutar();
    const valeria = clientes.find((cliente) => cliente.nombre === 'Valeria');
    const diego = clientes.find((cliente) => cliente.nombre === 'Diego Alejandro');
    const lucia = clientes.find((cliente) => cliente.nombre === 'Lucía Valentina');
    if (!valeria || !diego || !lucia) throw new Error('Faltan clientes del seed.');

    const entrada = await servicios.registrarAsistencia.ejecutar(valeria.id);
    expect(entrada.estado).toBe('registrada');

    const repetida = await servicios.registrarAsistencia.ejecutar(valeria.id);
    expect(repetida.estado).toBe('ya_en_gimnasio');

    const salida = await servicios.registrarSalida.ejecutar(valeria.id);
    expect(salida.estado).toBe('salida_registrada');

    const asistencias = await servicios.listarAsistenciasHoy.ejecutar();
    const asistenciaValeria = asistencias.find((a) => a.clienteId === valeria.id);
    expect(asistenciaValeria?.fechaHoraSalida).not.toBeNull();
    expect(asistenciaValeria?.planNombre).toBe('Trimestral');
    expect(asistencias).toHaveLength(4);

    const reintento = await servicios.registrarAsistencia.ejecutar(valeria.id);
    expect(reintento.estado).toBe('ya_asistio');
    expect(await servicios.listarAsistenciasHoy.ejecutar()).toHaveLength(4);

    const deshecha = await servicios.deshacerAsistencia.ejecutar(valeria.id);
    expect(deshecha.estado).toBe('deshecha');
    expect(await servicios.listarAsistenciasHoy.ejecutar()).toHaveLength(3);

    const reingreso = await servicios.registrarAsistencia.ejecutar(valeria.id);
    expect(reingreso.estado).toBe('registrada');
    expect(await servicios.listarAsistenciasHoy.ejecutar()).toHaveLength(4);

    expect((await servicios.registrarAsistencia.ejecutar(diego.id)).estado).toBe('sin_membresia');
    expect((await servicios.registrarAsistencia.ejecutar(lucia.id)).estado).toBe('sin_membresia');
  });

  test('renueva y cambia de plan con el cliente sembrado', async () => {
    const { servicios } = await prepararApp();
    const planes = await servicios.listarPlanes.ejecutar();
    const mensual = planes.find((plan) => plan.nombre === 'Mensual');
    const trimestral = planes.find((plan) => plan.nombre === 'Trimestral');
    if (!mensual || !trimestral) throw new Error('Faltan planes del seed.');

    const paola = (await servicios.listarClientes.ejecutar({ texto: 'Paola' }))[0];
    if (!paola) throw new Error('Falta Paola en el seed.');

    const renovacion = await servicios.asignarMembresia.ejecutar(paola.id, mensual.id);
    expect(renovacion.modo).toBe('renovacion');

    const detalleRenovado = await servicios.obtenerCliente.ejecutar(paola.id);
    expect(detalleRenovado.membresiaVigente?.fechaFin).toBe(paola.membresiaVigente?.fechaFin);
    expect(detalleRenovado.membresiasActivas).toHaveLength(2);

    const vigente = detalleRenovado.membresiaVigente;
    const proxima = detalleRenovado.proximaMembresia;
    if (!vigente || !proxima) throw new Error('Se esperaba una renovación programada.');
    expect(proxima.fechaInicio).toBe(sumarDias(vigente.fechaFin, 1));
    expect(proxima.fechaFin).toBe(sumarDias(proxima.fechaInicio, 29));

    const cambio = await servicios.asignarMembresia.ejecutar(paola.id, trimestral.id);
    expect(cambio.modo).toBe('cambio');
    expect(cambio.reemplazadas).toHaveLength(2);

    const detalleCambiado = await servicios.obtenerCliente.ejecutar(paola.id);
    expect(detalleCambiado.membresiaVigente?.planNombre).toBe('Trimestral');
    expect(detalleCambiado.membresiaVigente?.precioPagado).toBe(1200);
    expect(detalleCambiado.proximaMembresia).toBeNull();
    expect(detalleCambiado.historialMembresias).toHaveLength(3);

    const cancelacion = await servicios.cancelarMembresia.ejecutar(paola.id);
    expect(cancelacion.canceladas).toBe(1);
    const detalleCancelado = await servicios.obtenerCliente.ejecutar(paola.id);
    expect(detalleCancelado.membresiaVigente).toBeNull();
    expect(detalleCancelado.membresiasActivas).toHaveLength(0);
  });

  test('CRUD de clientes con cascada al eliminar', async () => {
    const { db, servicios } = await prepararApp();
    const planes = await servicios.listarPlanes.ejecutar();
    const mensual = planes.find((plan) => plan.nombre === 'Mensual');
    if (!mensual) throw new Error('Falta el plan Mensual.');

    const creado = await servicios.crearCliente.ejecutar({
      nombre: 'Roberto',
      apellidos: 'Prueba',
      telefono: '477-555-0000',
      email: 'roberto@ejemplo.com',
      fechaNacimiento: '1990-05-20',
      contactoEmergencia: null,
      notas: 'Cliente de prueba',
    });
    expect(creado.telefono).toBe('4775550000');

    const encontrado = await servicios.listarClientes.ejecutar({ texto: 'roberto' });
    expect(encontrado).toHaveLength(1);

    const actualizado = await servicios.actualizarCliente.ejecutar(creado.id, {
      nombre: 'Roberto Carlos',
      apellidos: 'Prueba',
      telefono: '4775550000',
      email: null,
      fechaNacimiento: null,
      contactoEmergencia: null,
      notas: null,
    });
    expect(actualizado.nombre).toBe('Roberto Carlos');

    await servicios.asignarMembresia.ejecutar(creado.id, mensual.id);
    await servicios.registrarAsistencia.ejecutar(creado.id);

    await servicios.eliminarCliente.ejecutar(creado.id);

    expect(await servicios.listarClientes.ejecutar({ texto: 'roberto' })).toHaveLength(0);
    const membresias = await db.getFirstAsync<{ total: number }>(
      'SELECT COUNT(*) AS total FROM membresias WHERE cliente_id = ?',
      creado.id,
    );
    const asistencias = await db.getFirstAsync<{ total: number }>(
      'SELECT COUNT(*) AS total FROM asistencias WHERE cliente_id = ?',
      creado.id,
    );
    expect(membresias?.total).toBe(0);
    expect(asistencias?.total).toBe(0);
  });

  test('CRUD de planes: desactiva con historial y elimina sin membresías', async () => {
    const { servicios } = await prepararApp();

    const estudiante = await servicios.crearPlan.ejecutar({
      nombre: 'Estudiante',
      descripcion: 'Plan con credencial vigente',
      precio: 350,
      moneda: 'USD',
      duracionDias: 30,
      color: '#5AC8FA',
      activo: true,
    });
    const actualizado = await servicios.actualizarPlan.ejecutar(estudiante.id, {
      nombre: 'Estudiante',
      descripcion: 'Plan con credencial vigente',
      precio: 380,
      moneda: 'USD',
      duracionDias: 30,
      color: '#5AC8FA',
      activo: true,
    });
    expect(actualizado.precio).toBe(380);

    const enBolivares = await servicios.crearPlan.ejecutar({
      nombre: 'Pase en bolívares',
      descripcion: null,
      precio: 150,
      moneda: 'VES',
      duracionDias: 1,
      color: '#FF5C9A',
      activo: true,
    });
    expect(enBolivares.moneda).toBe('VES');

    const leido = await servicios.obtenerPlan.ejecutar(enBolivares.id);
    expect(leido.moneda).toBe('VES');

    const monedaActualizada = await servicios.actualizarPlan.ejecutar(enBolivares.id, {
      nombre: 'Pase en bolívares',
      descripcion: null,
      precio: 150,
      moneda: 'USD',
      duracionDias: 1,
      color: '#FF5C9A',
      activo: true,
    });
    expect(monedaActualizada.moneda).toBe('USD');

    const planes = await servicios.listarPlanes.ejecutar();
    const mensual = planes.find((plan) => plan.nombre === 'Mensual');
    if (!mensual) throw new Error('Falta el plan Mensual.');

    const resultadoConHistorial = await servicios.eliminarPlan.ejecutar(mensual.id);
    expect(resultadoConHistorial.desactivado).toBe(true);
    const activos = await servicios.listarPlanes.ejecutar({ incluirInactivos: false });
    expect(activos.some((plan) => plan.id === mensual.id)).toBe(false);

    const resultadoSinHistorial = await servicios.eliminarPlan.ejecutar(estudiante.id);
    expect(resultadoSinHistorial.eliminado).toBe(true);
    const todos = await servicios.listarPlanes.ejecutar();
    expect(todos.some((plan) => plan.id === estudiante.id)).toBe(false);
  });

  test('separa los ingresos del mes por moneda', async () => {
    const { servicios } = await prepararApp();
    const planes = await servicios.listarPlanes.ejecutar();
    const pase = planes.find((plan) => plan.nombre === '1 Día');
    if (!pase) throw new Error('Falta el plan 1 Día del seed.');

    const diego = (await servicios.listarClientes.ejecutar({ texto: 'Diego' }))[0];
    if (!diego) throw new Error('Falta Diego en el seed.');

    await servicios.asignarMembresia.ejecutar(diego.id, pase.id);

    const detalle = await servicios.obtenerCliente.ejecutar(diego.id);
    expect(detalle.membresiaVigente?.planMoneda).toBe('VES');

    const resumen = await servicios.obtenerResumenDashboard.ejecutar();
    expect(resumen.ingresosMes.bs).toBe(80);
    expect(resumen.ingresosMes.usd).toBeGreaterThanOrEqual(2550);
  });
});
