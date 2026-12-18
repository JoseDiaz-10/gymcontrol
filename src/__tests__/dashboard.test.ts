import { ObtenerResumenDashboard } from '@/application/dashboard/ObtenerResumenDashboard';
import { AlmacenEnMemoria } from '@/testing/almacenEnMemoria';

const AHORA = new Date(2026, 5, 15, 10, 0, 0);

describe('ObtenerResumenDashboard', () => {
  test('resume clientes, membresías, asistencias e ingresos del mes', async () => {
    const almacen = new AlmacenEnMemoria();
    const repos = almacen.repositorios();
    const resumen = new ObtenerResumenDashboard(
      repos.clientes,
      repos.planes,
      repos.membresias,
      repos.asistencias,
    );

    const plan = await repos.planes.crear(
      {
        nombre: 'Mensual',
        descripcion: null,
        precio: 450,
        moneda: 'USD',
        duracionDias: 30,
        color: '#D4FF3F',
        activo: true,
      },
      '2026-01-01T10:00:00',
    );
    const trimestral = await repos.planes.crear(
      {
        nombre: 'Trimestral',
        descripcion: null,
        precio: 1200,
        moneda: 'VES',
        duracionDias: 90,
        color: '#FF8A3D',
        activo: true,
      },
      '2026-01-01T10:00:00',
    );

    const ana = await repos.clientes.crear(
      {
        nombre: 'Ana',
        apellidos: 'Ramírez',
        telefono: '4770000001',
        email: null,
        fechaNacimiento: null,
        contactoEmergencia: null,
        notas: null,
      },
      '2026-01-01T10:00:00',
    );
    const carlos = await repos.clientes.crear(
      {
        nombre: 'Carlos',
        apellidos: 'Méndez',
        telefono: '4770000002',
        email: null,
        fechaNacimiento: null,
        contactoEmergencia: null,
        notas: null,
      },
      '2026-01-01T10:00:00',
    );
    const diego = await repos.clientes.crear(
      {
        nombre: 'Diego',
        apellidos: 'Castro',
        telefono: '4770000003',
        email: null,
        fechaNacimiento: null,
        contactoEmergencia: null,
        notas: null,
      },
      '2026-01-01T10:00:00',
    );

    await repos.membresias.crear(
      {
        clienteId: ana.id,
        planId: plan.id,
        fechaInicio: '2026-06-01',
        fechaFin: '2026-06-20',
        precioPagado: 450,
        estado: 'activa',
      },
      '2026-06-01T10:00:00',
    );
    await repos.membresias.crear(
      {
        clienteId: carlos.id,
        planId: trimestral.id,
        fechaInicio: '2026-06-01',
        fechaFin: '2026-08-29',
        precioPagado: 1200,
        estado: 'activa',
      },
      '2026-06-01T10:00:00',
    );

    await repos.asistencias.crear(
      { clienteId: ana.id, fechaHoraEntrada: '2026-06-15T08:00:00', fecha: '2026-06-15' },
      '2026-06-15T08:00:00',
    );
    await repos.asistencias.crear(
      { clienteId: carlos.id, fechaHoraEntrada: '2026-06-15T08:30:00', fecha: '2026-06-15' },
      '2026-06-15T08:30:00',
    );
    await repos.asistencias.registrarSalida(
      almacen.asistencias[1].id,
      '2026-06-15T09:30:00',
    );
    await repos.asistencias.crear(
      { clienteId: carlos.id, fechaHoraEntrada: '2026-06-14T08:30:00', fecha: '2026-06-14' },
      '2026-06-14T08:30:00',
    );
    await repos.asistencias.crear(
      { clienteId: ana.id, fechaHoraEntrada: '2026-06-13T08:00:00', fecha: '2026-06-13' },
      '2026-06-13T08:00:00',
    );

    const datos = await resumen.ejecutar(AHORA);

    expect(datos.totalClientes).toBe(3);
    expect(datos.clientesVigentes).toBe(2);
    expect(datos.clientesPorVencer).toBe(1);
    expect(datos.clientesSinPlan).toBe(1);
    expect(datos.asistenciasHoy).toBe(2);
    expect(datos.asistenciasAyer).toBe(1);
    expect(datos.enGimnasioAhora).toBe(1);
    expect(datos.ingresosMes).toEqual({ usd: 450, bs: 1200 });
    expect(datos.planesActivos).toBe(2);
    expect(datos.asistenciasSemana).toHaveLength(7);
    expect(datos.asistenciasSemana[6]).toEqual({ fecha: '2026-06-15', total: 2 });
    expect(datos.asistenciasSemana[0]).toEqual({ fecha: '2026-06-09', total: 0 });
    expect(datos.proximosVencimientos).toHaveLength(1);
    expect(datos.proximosVencimientos[0].clienteNombre).toBe('Ana');
    expect(datos.presentes).toHaveLength(1);
    expect(datos.presentes[0].clienteId).toBe(ana.id);
    expect(diego.id).toBeGreaterThan(0);
  });
});
