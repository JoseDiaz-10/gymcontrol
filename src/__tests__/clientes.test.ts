import { ActualizarCliente } from '@/application/clientes/ActualizarCliente';
import { CrearCliente } from '@/application/clientes/CrearCliente';
import { EliminarCliente } from '@/application/clientes/EliminarCliente';
import { ListarClientes } from '@/application/clientes/ListarClientes';
import { CrearPlan } from '@/application/planes/CrearPlan';
import { EliminarPlan } from '@/application/planes/EliminarPlan';
import type { DatosCliente } from '@/domain/entities/Cliente';
import { ErrorNoEncontrado, ErrorValidacion } from '@/domain/utils/errores';
import { AlmacenEnMemoria } from '@/testing/almacenEnMemoria';

const AHORA = new Date(2026, 5, 15, 10, 0, 0);
const HOY = '2026-06-15';

const DATOS_BASE: DatosCliente = {
  nombre: '  Ana Sofía ',
  apellidos: ' Ramírez  Torres ',
  telefono: '477-123-4567',
  email: 'ANA@Ejemplo.com',
  fechaNacimiento: '1996-04-12',
  contactoEmergencia: null,
  notas: null,
};

function datosDe(nombre: string, apellidos: string, telefono: string | null): DatosCliente {
  return { ...DATOS_BASE, nombre, apellidos, telefono, email: null, fechaNacimiento: null };
}

describe('CrearCliente', () => {
  test('normaliza los datos antes de guardarlos', async () => {
    const almacen = new AlmacenEnMemoria();
    const repos = almacen.repositorios();
    const crear = new CrearCliente(repos.clientes);

    const cliente = await crear.ejecutar(DATOS_BASE, AHORA);

    expect(cliente.nombre).toBe('Ana Sofía');
    expect(cliente.apellidos).toBe('Ramírez Torres');
    expect(cliente.telefono).toBe('4771234567');
    expect(cliente.email).toBe('ana@ejemplo.com');
    expect(cliente.creadoEn).toBe('2026-06-15T10:00:00');
    expect(almacen.clientes).toHaveLength(1);
  });

  test('el teléfono es opcional', async () => {
    const almacen = new AlmacenEnMemoria();
    const repos = almacen.repositorios();
    const crear = new CrearCliente(repos.clientes);

    const sinTelefono = await crear.ejecutar(datosDe('Sofía', 'López', null), AHORA);
    expect(sinTelefono.telefono).toBeNull();

    const otroSinTelefono = await crear.ejecutar(datosDe('Mateo', 'Pérez', ''), AHORA);
    expect(otroSinTelefono.telefono).toBeNull();
    expect(almacen.clientes).toHaveLength(2);
  });

  test('solo exige nombre y apellido cuando no hay teléfono', async () => {
    const almacen = new AlmacenEnMemoria();
    const crear = new CrearCliente(almacen.repositorios().clientes);

    const error = await crear
      .ejecutar(
        {
          nombre: 'A',
          apellidos: '',
          telefono: null,
          email: null,
          fechaNacimiento: null,
          contactoEmergencia: null,
          notas: null,
        },
        AHORA,
      )
      .catch((fallo: unknown) => fallo);

    expect(error).toBeInstanceOf(ErrorValidacion);
    if (!(error instanceof ErrorValidacion)) throw new Error('Se esperaba ErrorValidacion.');
    expect(Object.keys(error.errores).sort()).toEqual(['apellidos', 'nombre']);
  });

  test('rechaza teléfonos duplicados', async () => {
    const almacen = new AlmacenEnMemoria();
    const repos = almacen.repositorios();
    const crear = new CrearCliente(repos.clientes);

    await crear.ejecutar(DATOS_BASE, AHORA);

    await expect(
      crear.ejecutar(datosDe('Otra', 'Persona', '477 123 4567'), AHORA),
    ).rejects.toMatchObject({
      name: 'ErrorValidacion',
      errores: { telefono: expect.any(String) },
    });
  });

  test('valida los campos obligatorios y formatos', async () => {
    const almacen = new AlmacenEnMemoria();
    const crear = new CrearCliente(almacen.repositorios().clientes);

    const error = await crear
      .ejecutar(
        {
          nombre: 'A',
          apellidos: '',
          telefono: '123',
          email: 'correo-invalido',
          fechaNacimiento: '2030-01-01',
          contactoEmergencia: null,
          notas: null,
        },
        AHORA,
      )
      .catch((fallo: unknown) => fallo);

    expect(error).toBeInstanceOf(ErrorValidacion);
    if (!(error instanceof ErrorValidacion)) throw new Error('Se esperaba ErrorValidacion.');
    expect(Object.keys(error.errores).sort()).toEqual(
      ['apellidos', 'email', 'fechaNacimiento', 'nombre', 'telefono'].sort(),
    );
  });
});

describe('ActualizarCliente y EliminarCliente', () => {
  test('no permite usar el teléfono de otro cliente', async () => {
    const almacen = new AlmacenEnMemoria();
    const repos = almacen.repositorios();
    const crear = new CrearCliente(repos.clientes);
    const actualizar = new ActualizarCliente(repos.clientes);

    const ana = await crear.ejecutar(DATOS_BASE, AHORA);
    const luis = await crear.ejecutar(datosDe('Luis', 'Pérez', '4770000000'), AHORA);

    await expect(
      actualizar.ejecutar(luis.id, datosDe('Luis', 'Pérez', '4771234567'), AHORA),
    ).rejects.toBeInstanceOf(ErrorValidacion);

    const actualizado = await actualizar.ejecutar(
      ana.id,
      datosDe('Ana Sofía', 'Ramírez', '4771234567'),
      AHORA,
    );
    expect(actualizado.apellidos).toBe('Ramírez');
  });

  test('eliminar un cliente borra sus membresías y asistencias', async () => {
    const almacen = new AlmacenEnMemoria();
    const repos = almacen.repositorios();
    const crear = new CrearCliente(repos.clientes);
    const eliminar = new EliminarCliente(repos.clientes);

    const cliente = await crear.ejecutar(DATOS_BASE, AHORA);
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
    await repos.asistencias.crear(
      { clienteId: cliente.id, fechaHoraEntrada: '2026-06-15T08:00:00', fecha: '2026-06-15' },
      '2026-06-15T08:00:00',
    );

    await eliminar.ejecutar(cliente.id);

    expect(almacen.clientes).toHaveLength(0);
    expect(almacen.membresias).toHaveLength(0);
    expect(almacen.asistencias).toHaveLength(0);
    await expect(eliminar.ejecutar(cliente.id)).rejects.toBeInstanceOf(ErrorNoEncontrado);
  });
});

describe('ListarClientes con filtros', () => {
  async function prepararDirectorio() {
    const almacen = new AlmacenEnMemoria();
    const repos = almacen.repositorios();
    const crearCliente = new CrearCliente(repos.clientes);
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

    const maria = await crearCliente.ejecutar(
      datosDe('María', 'López', '4770000001'),
      AHORA,
    );
    const carlos = await crearCliente.ejecutar(
      datosDe('Carlos', 'Méndez', '4770000002'),
      AHORA,
    );
    const lucia = await crearCliente.ejecutar(
      datosDe('Lucía', 'Morales', '4770000003'),
      AHORA,
    );
    await crearCliente.ejecutar(datosDe('Diego', 'Castro', '4770000004'), AHORA);

    await repos.membresias.crear(
      {
        clienteId: maria.id,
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
        planId: plan.id,
        fechaInicio: '2026-06-01',
        fechaFin: '2026-08-01',
        precioPagado: 450,
        estado: 'activa',
      },
      '2026-06-01T10:00:00',
    );
    await repos.membresias.crear(
      {
        clienteId: lucia.id,
        planId: plan.id,
        fechaInicio: '2026-05-01',
        fechaFin: '2026-05-30',
        precioPagado: 450,
        estado: 'vencida',
      },
      '2026-05-01T10:00:00',
    );

    return { listar: new ListarClientes(repos.clientes) };
  }

  test('busca ignorando acentos y mayúsculas', async () => {
    const { listar } = await prepararDirectorio();

    const resultados = await listar.ejecutar({ texto: 'MARIA' }, HOY);
    expect(resultados.map((cliente) => cliente.nombre)).toEqual(['María']);

    const porTelefono = await listar.ejecutar({ texto: '0003' }, HOY);
    expect(porTelefono.map((cliente) => cliente.nombre)).toEqual(['Lucía']);
  });

  test('filtra por estado de membresía', async () => {
    const { listar } = await prepararDirectorio();

    const vigentes = await listar.ejecutar({ estado: 'vigentes' }, HOY);
    expect(vigentes.map((cliente) => cliente.nombre)).toEqual(['Carlos', 'María']);

    const porVencer = await listar.ejecutar({ estado: 'por_vencer' }, HOY);
    expect(porVencer.map((cliente) => cliente.nombre)).toEqual(['María']);

    const sinPlan = await listar.ejecutar({ estado: 'sin_plan' }, HOY);
    expect(sinPlan.map((cliente) => cliente.nombre)).toEqual(['Diego', 'Lucía']);
  });
});

describe('Planes', () => {
  test('valida precio y duración al crear un plan', async () => {
    const almacen = new AlmacenEnMemoria();
    const crearPlan = new CrearPlan(almacen.repositorios().planes);

    const error = await crearPlan
      .ejecutar(
        {
          nombre: 'Plan inválido',
          descripcion: null,
          precio: -10,
          moneda: 'USD',
          duracionDias: 0,
          color: '#D4FF3F',
          activo: true,
        },
        AHORA,
      )
      .catch((fallo: unknown) => fallo);

    expect(error).toBeInstanceOf(ErrorValidacion);
    if (!(error instanceof ErrorValidacion)) throw new Error('Se esperaba ErrorValidacion.');
    expect(error.errores.precio).toBeDefined();
    expect(error.errores.duracionDias).toBeDefined();
  });

  test('rechaza una moneda inválida al crear un plan', async () => {
    const almacen = new AlmacenEnMemoria();
    const crearPlan = new CrearPlan(almacen.repositorios().planes);

    const error = await crearPlan
      .ejecutar(
        {
          nombre: 'Plan en euros',
          descripcion: null,
          precio: 100,
          moneda: 'EUR' as 'USD',
          duracionDias: 30,
          color: '#D4FF3F',
          activo: true,
        },
        AHORA,
      )
      .catch((fallo: unknown) => fallo);

    expect(error).toBeInstanceOf(ErrorValidacion);
    if (!(error instanceof ErrorValidacion)) throw new Error('Se esperaba ErrorValidacion.');
    expect(error.errores.moneda).toBeDefined();
  });

  test('desactiva el plan si tiene membresías y lo elimina si no tiene', async () => {
    const almacen = new AlmacenEnMemoria();
    const repos = almacen.repositorios();
    const eliminarPlan = new EliminarPlan(repos.planes);
    const crearPlan = new CrearPlan(repos.planes);

    const conUso = await crearPlan.ejecutar(
      {
        nombre: 'Mensual',
        descripcion: null,
        precio: 450,
        moneda: 'USD',
        duracionDias: 30,
        color: '#D4FF3F',
        activo: true,
      },
      AHORA,
    );
    const sinUso = await crearPlan.ejecutar(
      {
        nombre: 'Prueba',
        descripcion: null,
        precio: 100,
        moneda: 'USD',
        duracionDias: 7,
        color: '#FF8A3D',
        activo: true,
      },
      AHORA,
    );

    const cliente = await repos.clientes.crear(datosDe('Ana', 'Ramírez', '4771234567'), '2026-01-01T10:00:00');
    await repos.membresias.crear(
      {
        clienteId: cliente.id,
        planId: conUso.id,
        fechaInicio: '2026-06-01',
        fechaFin: '2026-06-30',
        precioPagado: 450,
        estado: 'activa',
      },
      '2026-06-01T10:00:00',
    );

    const resultadoConUso = await eliminarPlan.ejecutar(conUso.id);
    expect(resultadoConUso.desactivado).toBe(true);
    expect((await repos.planes.obtenerPorId(conUso.id))?.activo).toBe(false);

    const resultadoSinUso = await eliminarPlan.ejecutar(sinUso.id);
    expect(resultadoSinUso.eliminado).toBe(true);
    expect(await repos.planes.obtenerPorId(sinUso.id)).toBeNull();
  });
});
