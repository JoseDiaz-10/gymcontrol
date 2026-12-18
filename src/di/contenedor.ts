import type { SQLiteDatabase } from 'expo-sqlite';

import { DeshacerAsistencia } from '@/application/asistencias/DeshacerAsistencia';
import { ListarAsistenciasHoy } from '@/application/asistencias/ListarAsistenciasHoy';
import { RegistrarAsistencia } from '@/application/asistencias/RegistrarAsistencia';
import { RegistrarSalida } from '@/application/asistencias/RegistrarSalida';
import { ActualizarCliente } from '@/application/clientes/ActualizarCliente';
import { CrearCliente } from '@/application/clientes/CrearCliente';
import { EliminarCliente } from '@/application/clientes/EliminarCliente';
import { ListarClientes } from '@/application/clientes/ListarClientes';
import { ObtenerCliente } from '@/application/clientes/ObtenerCliente';
import { ObtenerResumenDashboard } from '@/application/dashboard/ObtenerResumenDashboard';
import { AsignarMembresia } from '@/application/membresias/AsignarMembresia';
import { CancelarMembresia } from '@/application/membresias/CancelarMembresia';
import { ActualizarPlan } from '@/application/planes/ActualizarPlan';
import { CrearPlan } from '@/application/planes/CrearPlan';
import { EliminarPlan } from '@/application/planes/EliminarPlan';
import { ListarPlanes } from '@/application/planes/ListarPlanes';
import { ObtenerPlan } from '@/application/planes/ObtenerPlan';
import { SqliteAsistenciaRepository } from '@/infrastructure/database/repositories/SqliteAsistenciaRepository';
import { SqliteClienteRepository } from '@/infrastructure/database/repositories/SqliteClienteRepository';
import { SqliteMembresiaRepository } from '@/infrastructure/database/repositories/SqliteMembresiaRepository';
import { SqlitePlanRepository } from '@/infrastructure/database/repositories/SqlitePlanRepository';

export interface Servicios {
  listarClientes: ListarClientes;
  obtenerCliente: ObtenerCliente;
  crearCliente: CrearCliente;
  actualizarCliente: ActualizarCliente;
  eliminarCliente: EliminarCliente;
  listarPlanes: ListarPlanes;
  obtenerPlan: ObtenerPlan;
  crearPlan: CrearPlan;
  actualizarPlan: ActualizarPlan;
  eliminarPlan: EliminarPlan;
  asignarMembresia: AsignarMembresia;
  cancelarMembresia: CancelarMembresia;
  registrarAsistencia: RegistrarAsistencia;
  registrarSalida: RegistrarSalida;
  deshacerAsistencia: DeshacerAsistencia;
  listarAsistenciasHoy: ListarAsistenciasHoy;
  obtenerResumenDashboard: ObtenerResumenDashboard;
}

export function crearServicios(db: SQLiteDatabase): Servicios {
  const clientes = new SqliteClienteRepository(db);
  const planes = new SqlitePlanRepository(db);
  const membresias = new SqliteMembresiaRepository(db);
  const asistencias = new SqliteAsistenciaRepository(db);

  return {
    listarClientes: new ListarClientes(clientes),
    obtenerCliente: new ObtenerCliente(clientes, membresias, asistencias),
    crearCliente: new CrearCliente(clientes),
    actualizarCliente: new ActualizarCliente(clientes),
    eliminarCliente: new EliminarCliente(clientes),
    listarPlanes: new ListarPlanes(planes),
    obtenerPlan: new ObtenerPlan(planes),
    crearPlan: new CrearPlan(planes),
    actualizarPlan: new ActualizarPlan(planes),
    eliminarPlan: new EliminarPlan(planes),
    asignarMembresia: new AsignarMembresia(clientes, planes, membresias),
    cancelarMembresia: new CancelarMembresia(membresias),
    registrarAsistencia: new RegistrarAsistencia(clientes, membresias, asistencias),
    registrarSalida: new RegistrarSalida(asistencias),
    deshacerAsistencia: new DeshacerAsistencia(asistencias),
    listarAsistenciasHoy: new ListarAsistenciasHoy(asistencias),
    obtenerResumenDashboard: new ObtenerResumenDashboard(clientes, planes, membresias, asistencias),
  };
}
