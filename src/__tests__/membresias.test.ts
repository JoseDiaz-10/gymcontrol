import { AsignarMembresia } from '@/application/membresias/AsignarMembresia';
import { CancelarMembresia } from '@/application/membresias/CancelarMembresia';
import { ErrorNoEncontrado, ErrorReglaNegocio } from '@/domain/utils/errores';
import { AlmacenEnMemoria } from '@/testing/almacenEnMemoria';

const AHORA = new Date(2026, 5, 15, 10, 0, 0);

async function prepararEntorno() {
  const almacen = new AlmacenEnMemoria();
  const repos = almacen.repositorios();

  const cliente = await repos.clientes.crear(
    {
      nombre: 'Ana',
      apellidos: 'Ramírez',
      telefono: '4771234567',
      email: null,
      fechaNacimiento: null,
      contactoEmergencia: null,
      notas: null,
    },
    '2026-01-01T10:00:00',
  );
  const mensual = await repos.planes.crear(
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
      moneda: 'USD',
      duracionDias: 90,
      color: '#FF8A3D',
      activo: true,
    },
    '2026-01-01T10:00:00',
  );

  return {
    almacen,
    repos,
    cliente,
    mensual,
    trimestral,
    asignar: new AsignarMembresia(repos.clientes, repos.planes, repos.membresias),
    cancelar: new CancelarMembresia(repos.membresias),
  };
}

describe('AsignarMembresia', () => {
  test('asigna un plan nuevo desde hoy', async () => {
    const { repos, cliente, mensual, asignar } = await prepararEntorno();

    const resultado = await asignar.ejecutar(cliente.id, mensual.id, AHORA);

    expect(resultado.modo).toBe('nueva');
    expect(resultado.membresia.fechaInicio).toBe('2026-06-15');
    expect(resultado.membresia.fechaFin).toBe('2026-07-14');
    expect(resultado.membresia.precioPagado).toBe(450);
    expect(resultado.membresia.estado).toBe('activa');
    expect(await repos.membresias.listarPorCliente(cliente.id)).toHaveLength(1);
  });

  test('renueva el mismo plan encadenando fechas', async () => {
    const { repos, cliente, mensual, asignar } = await prepararEntorno();

    await asignar.ejecutar(cliente.id, mensual.id, AHORA);
    const renovacion = await asignar.ejecutar(cliente.id, mensual.id, AHORA);

    expect(renovacion.modo).toBe('renovacion');
    expect(renovacion.membresia.fechaInicio).toBe('2026-07-15');
    expect(renovacion.membresia.fechaFin).toBe('2026-08-13');
    expect(renovacion.reemplazadas).toEqual([]);
    expect(await repos.membresias.listarActivasPorCliente(cliente.id)).toHaveLength(2);
  });

  test('cambia de plan reemplazando las membresías activas', async () => {
    const { repos, cliente, mensual, trimestral, asignar } = await prepararEntorno();

    const primera = await asignar.ejecutar(cliente.id, mensual.id, AHORA);
    await asignar.ejecutar(cliente.id, mensual.id, AHORA);
    const cambio = await asignar.ejecutar(cliente.id, trimestral.id, AHORA);

    expect(cambio.modo).toBe('cambio');
    expect(cambio.membresia.fechaInicio).toBe('2026-06-15');
    expect(cambio.membresia.fechaFin).toBe('2026-09-12');
    expect(cambio.membresia.precioPagado).toBe(1200);
    expect(cambio.reemplazadas).toHaveLength(2);

    const primeraActualizada = await repos.membresias.obtenerPorId(primera.membresia.id);
    expect(primeraActualizada?.estado).toBe('reemplazada');
    expect(await repos.membresias.listarActivasPorCliente(cliente.id)).toHaveLength(1);
  });

  test('no permite asignar un plan inactivo', async () => {
    const { repos, cliente, asignar } = await prepararEntorno();
    const inactivo = await repos.planes.crear(
      {
        nombre: 'Antiguo',
        descripcion: null,
        precio: 300,
        moneda: 'USD',
        duracionDias: 30,
        color: '#FFB020',
        activo: false,
      },
      '2026-01-01T10:00:00',
    );

    await expect(asignar.ejecutar(cliente.id, inactivo.id, AHORA)).rejects.toBeInstanceOf(
      ErrorReglaNegocio,
    );
  });

  test('falla si el cliente o el plan no existen', async () => {
    const { cliente, mensual, asignar } = await prepararEntorno();

    await expect(asignar.ejecutar(999, mensual.id, AHORA)).rejects.toBeInstanceOf(
      ErrorNoEncontrado,
    );
    await expect(asignar.ejecutar(cliente.id, 999, AHORA)).rejects.toBeInstanceOf(
      ErrorNoEncontrado,
    );
  });
});

describe('CancelarMembresia', () => {
  test('cancela todas las membresías activas del cliente', async () => {
    const { repos, cliente, mensual, asignar, cancelar } = await prepararEntorno();

    await asignar.ejecutar(cliente.id, mensual.id, AHORA);
    await asignar.ejecutar(cliente.id, mensual.id, AHORA);

    const resultado = await cancelar.ejecutar(cliente.id);

    expect(resultado.canceladas).toBe(2);
    expect(await repos.membresias.listarActivasPorCliente(cliente.id)).toHaveLength(0);
  });
});
