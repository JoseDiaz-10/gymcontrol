import { DeshacerAsistencia } from '@/application/asistencias/DeshacerAsistencia';
import { RegistrarAsistencia } from '@/application/asistencias/RegistrarAsistencia';
import { RegistrarSalida } from '@/application/asistencias/RegistrarSalida';
import { AlmacenEnMemoria } from '@/testing/almacenEnMemoria';

const AHORA = new Date(2026, 5, 15, 8, 30, 0);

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
  await repos.membresias.crear(
    {
      clienteId: cliente.id,
      planId: plan.id,
      fechaInicio: '2026-06-01',
      fechaFin: '2026-06-30',
      precioPagado: 450,
      estado: 'activa',
    },
    '2026-06-01T10:00:00',
  );

  return {
    almacen,
    repos,
    cliente,
    plan,
    registrarAsistencia: new RegistrarAsistencia(
      repos.clientes,
      repos.membresias,
      repos.asistencias,
    ),
    registrarSalida: new RegistrarSalida(repos.asistencias),
  };
}

describe('RegistrarAsistencia', () => {
  test('registra la entrada de un socio con membresía vigente', async () => {
    const { almacen, cliente, registrarAsistencia } = await prepararEntorno();

    const resultado = await registrarAsistencia.ejecutar(cliente.id, AHORA);

    expect(resultado.estado).toBe('registrada');
    if (resultado.estado !== 'registrada') throw new Error('Se esperaba una entrada registrada.');
    expect(resultado.asistencia.fecha).toBe('2026-06-15');
    expect(resultado.asistencia.fechaHoraEntrada).toBe('2026-06-15T08:30:00');
    expect(resultado.asistencia.fechaHoraSalida).toBeNull();
    expect(almacen.asistencias).toHaveLength(1);
  });

  test('evita una segunda entrada abierta el mismo día', async () => {
    const { almacen, cliente, registrarAsistencia } = await prepararEntorno();

    await registrarAsistencia.ejecutar(cliente.id, AHORA);
    const segundoIntento = await registrarAsistencia.ejecutar(
      cliente.id,
      new Date(2026, 5, 15, 9, 0, 0),
    );

    expect(segundoIntento.estado).toBe('ya_en_gimnasio');
    expect(almacen.asistencias).toHaveLength(1);
  });

  test('rechaza a un cliente sin membresía', async () => {
    const { repos, registrarAsistencia } = await prepararEntorno();
    const nuevo = await repos.clientes.crear(
      {
        nombre: 'Diego',
        apellidos: 'Castro',
        telefono: '4770000000',
        email: null,
        fechaNacimiento: null,
        contactoEmergencia: null,
        notas: null,
      },
      '2026-06-01T10:00:00',
    );

    const resultado = await registrarAsistencia.ejecutar(nuevo.id, AHORA);

    expect(resultado).toEqual({ estado: 'sin_membresia' });
  });

  test('rechaza membresías vencidas', async () => {
    const { repos, registrarAsistencia } = await prepararEntorno();
    const nuevo = await repos.clientes.crear(
      {
        nombre: 'Lucía',
        apellidos: 'Morales',
        telefono: '4771111111',
        email: null,
        fechaNacimiento: null,
        contactoEmergencia: null,
        notas: null,
      },
      '2026-01-01T10:00:00',
    );
    await repos.membresias.crear(
      {
        clienteId: nuevo.id,
        planId: 1,
        fechaInicio: '2026-04-01',
        fechaFin: '2026-04-30',
        precioPagado: 450,
        estado: 'vencida',
      },
      '2026-04-01T10:00:00',
    );

    const resultado = await registrarAsistencia.ejecutar(nuevo.id, AHORA);

    expect(resultado).toEqual({ estado: 'sin_membresia' });
  });

  test('informa cuando el cliente no existe', async () => {
    const { registrarAsistencia } = await prepararEntorno();
    expect(await registrarAsistencia.ejecutar(999, AHORA)).toEqual({
      estado: 'cliente_no_encontrado',
    });
  });
});

describe('RegistrarSalida', () => {
  test('cierra la asistencia abierta y no permite una segunda visita el mismo día', async () => {
    const { almacen, cliente, registrarAsistencia, registrarSalida } = await prepararEntorno();

    const entrada = await registrarAsistencia.ejecutar(cliente.id, AHORA);
    if (entrada.estado !== 'registrada') throw new Error('Se esperaba una entrada registrada.');

    const salida = await registrarSalida.ejecutar(cliente.id, new Date(2026, 5, 15, 10, 0, 0));
    expect(salida).toEqual({
      estado: 'salida_registrada',
      asistenciaId: entrada.asistencia.id,
      fechaHoraSalida: '2026-06-15T10:00:00',
    });

    const segundaSalida = await registrarSalida.ejecutar(cliente.id, new Date(2026, 5, 15, 10, 5, 0));
    expect(segundaSalida).toEqual({ estado: 'sin_asistencia' });

    const reingreso = await registrarAsistencia.ejecutar(cliente.id, new Date(2026, 5, 15, 18, 0, 0));
    expect(reingreso.estado).toBe('ya_asistio');
    if (reingreso.estado !== 'ya_asistio') throw new Error('Se esperaba ya_asistio.');
    expect(reingreso.asistencia.fechaHoraSalida).toBe('2026-06-15T10:00:00');
    expect(almacen.asistencias).toHaveLength(1);

    const diaSiguiente = await registrarAsistencia.ejecutar(cliente.id, new Date(2026, 5, 16, 7, 0, 0));
    expect(diaSiguiente.estado).toBe('registrada');
    expect(almacen.asistencias).toHaveLength(2);
  });
});

describe('DeshacerAsistencia', () => {
  test('deshace una visita cerrada y permite volver a registrarla', async () => {
    const { almacen, repos, cliente, registrarAsistencia, registrarSalida } =
      await prepararEntorno();
    const deshacer = new DeshacerAsistencia(repos.asistencias);

    await registrarAsistencia.ejecutar(cliente.id, AHORA);
    await registrarSalida.ejecutar(cliente.id, new Date(2026, 5, 15, 10, 0, 0));

    const resultado = await deshacer.ejecutar(cliente.id, new Date(2026, 5, 15, 11, 0, 0));
    expect(resultado.estado).toBe('deshecha');
    expect(almacen.asistencias).toHaveLength(0);

    const nuevoIntento = await registrarAsistencia.ejecutar(
      cliente.id,
      new Date(2026, 5, 15, 11, 5, 0),
    );
    expect(nuevoIntento.estado).toBe('registrada');
    expect(almacen.asistencias).toHaveLength(1);
  });

  test('deshace una visita abierta marcada por error', async () => {
    const { almacen, repos, cliente, registrarAsistencia } = await prepararEntorno();
    const deshacer = new DeshacerAsistencia(repos.asistencias);

    await registrarAsistencia.ejecutar(cliente.id, AHORA);

    const resultado = await deshacer.ejecutar(cliente.id, new Date(2026, 5, 15, 9, 0, 0));
    expect(resultado.estado).toBe('deshecha');
    expect(almacen.asistencias).toHaveLength(0);

    const reintento = await registrarAsistencia.ejecutar(cliente.id, new Date(2026, 5, 15, 9, 5, 0));
    expect(reintento.estado).toBe('registrada');
  });

  test('informa cuando no hay asistencia que deshacer', async () => {
    const { repos, cliente } = await prepararEntorno();
    const deshacer = new DeshacerAsistencia(repos.asistencias);

    expect(await deshacer.ejecutar(cliente.id, AHORA)).toEqual({ estado: 'sin_asistencia' });
  });
});
