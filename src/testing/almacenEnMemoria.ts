import type {
  Asistencia,
  AsistenciaDetalle,
  DatosNuevaAsistencia,
} from '@/domain/entities/Asistencia';
import type { Cliente, ClienteResumen, DatosCliente } from '@/domain/entities/Cliente';
import type {
  DatosNuevaMembresia,
  EstadoMembresia,
  Membresia,
  MembresiaDetalle,
  VencimientoDetalle,
} from '@/domain/entities/Membresia';
import { esMembresiaVigente } from '@/domain/entities/Membresia';
import type { DatosPlan, IngresosPorMoneda, Plan, PlanConSocios } from '@/domain/entities/Plan';
import type { AsistenciaRepository } from '@/domain/repositories/AsistenciaRepository';
import type { ClienteRepository } from '@/domain/repositories/ClienteRepository';
import type { MembresiaRepository } from '@/domain/repositories/MembresiaRepository';
import type { PlanRepository } from '@/domain/repositories/PlanRepository';
import type { FechaISO } from '@/domain/utils/fecha';
import { sumarDias } from '@/domain/utils/fecha';

type Tabla = 'clientes' | 'planes' | 'membresias' | 'asistencias';

export class AlmacenEnMemoria {
  clientes: Cliente[] = [];
  planes: Plan[] = [];
  membresias: Membresia[] = [];
  asistencias: Asistencia[] = [];
  private secuencias: Record<Tabla, number> = {
    clientes: 1,
    planes: 1,
    membresias: 1,
    asistencias: 1,
  };

  siguienteId(tabla: Tabla): number {
    const id = this.secuencias[tabla];
    this.secuencias[tabla] = id + 1;
    return id;
  }

  repositorios() {
    return {
      clientes: new ClientesEnMemoria(this),
      planes: new PlanesEnMemoria(this),
      membresias: new MembresiasEnMemoria(this),
      asistencias: new AsistenciasEnMemoria(this),
    };
  }
}

function detalleMembresia(almacen: AlmacenEnMemoria, membresia: Membresia): MembresiaDetalle {
  const plan = almacen.planes.find((candidato) => candidato.id === membresia.planId);
  return {
    ...membresia,
    planNombre: plan?.nombre ?? 'Plan',
    planColor: plan?.color ?? '#D4FF3F',
    planMoneda: plan?.moneda ?? 'USD',
    planDuracionDias: plan?.duracionDias ?? 0,
  };
}

class ClientesEnMemoria implements ClienteRepository {
  constructor(private readonly almacen: AlmacenEnMemoria) {}

  async crear(datos: DatosCliente, creadoEn: string): Promise<Cliente> {
    const cliente: Cliente = { id: this.almacen.siguienteId('clientes'), ...datos, creadoEn };
    this.almacen.clientes.push(cliente);
    return { ...cliente };
  }

  async actualizar(id: number, datos: DatosCliente): Promise<Cliente> {
    const indice = this.almacen.clientes.findIndex((cliente) => cliente.id === id);
    if (indice === -1) throw new Error('El cliente no existe.');
    const actualizado: Cliente = { ...this.almacen.clientes[indice], ...datos };
    this.almacen.clientes[indice] = actualizado;
    return { ...actualizado };
  }

  async obtenerPorId(id: number): Promise<Cliente | null> {
    const cliente = this.almacen.clientes.find((candidato) => candidato.id === id);
    return cliente ? { ...cliente } : null;
  }

  async buscarPorTelefono(telefono: string, excluirId?: number): Promise<Cliente | null> {
    const cliente = this.almacen.clientes.find(
      (candidato) => candidato.telefono === telefono && candidato.id !== excluirId,
    );
    return cliente ? { ...cliente } : null;
  }

  async listar(hoy: FechaISO): Promise<ClienteResumen[]> {
    return this.almacen.clientes.map((cliente) => {
      const activas = this.almacen.membresias
        .filter((membresia) => membresia.clienteId === cliente.id && membresia.estado === 'activa')
        .map((membresia) => detalleMembresia(this.almacen, membresia));
      const vigente =
        activas
          .filter((membresia) => esMembresiaVigente(membresia, hoy))
          .sort((a, b) => b.fechaFin.localeCompare(a.fechaFin))[0] ?? null;
      const proxima =
        activas
          .filter((membresia) => membresia.fechaInicio > hoy)
          .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))[0] ?? null;
      return { ...cliente, membresiaVigente: vigente, proximaMembresia: proxima };
    });
  }

  async eliminar(id: number): Promise<void> {
    this.almacen.clientes = this.almacen.clientes.filter((cliente) => cliente.id !== id);
    this.almacen.membresias = this.almacen.membresias.filter((m) => m.clienteId !== id);
    this.almacen.asistencias = this.almacen.asistencias.filter((a) => a.clienteId !== id);
  }
}

class PlanesEnMemoria implements PlanRepository {
  constructor(private readonly almacen: AlmacenEnMemoria) {}

  async crear(datos: DatosPlan, creadoEn: string): Promise<Plan> {
    const plan: Plan = { id: this.almacen.siguienteId('planes'), ...datos, creadoEn };
    this.almacen.planes.push(plan);
    return { ...plan };
  }

  async actualizar(id: number, datos: DatosPlan): Promise<Plan> {
    const indice = this.almacen.planes.findIndex((plan) => plan.id === id);
    if (indice === -1) throw new Error('El plan no existe.');
    const actualizado: Plan = { ...this.almacen.planes[indice], ...datos };
    this.almacen.planes[indice] = actualizado;
    return { ...actualizado };
  }

  async obtenerPorId(id: number): Promise<Plan | null> {
    const plan = this.almacen.planes.find((candidato) => candidato.id === id);
    return plan ? { ...plan } : null;
  }

  async listar(hoy: FechaISO, incluirInactivos: boolean): Promise<PlanConSocios[]> {
    return this.almacen.planes
      .filter((plan) => incluirInactivos || plan.activo)
      .map((plan) => ({
        ...plan,
        sociosVigentes: this.almacen.membresias.filter(
          (membresia) => membresia.planId === plan.id && esMembresiaVigente(membresia, hoy),
        ).length,
      }))
      .sort((a, b) => a.precio - b.precio || a.duracionDias - b.duracionDias);
  }

  async contarMembresias(planId: number): Promise<number> {
    return this.almacen.membresias.filter((membresia) => membresia.planId === planId).length;
  }

  async eliminar(id: number): Promise<void> {
    this.almacen.planes = this.almacen.planes.filter((plan) => plan.id !== id);
  }
}

class MembresiasEnMemoria implements MembresiaRepository {
  constructor(private readonly almacen: AlmacenEnMemoria) {}

  async crear(datos: DatosNuevaMembresia, creadoEn: string): Promise<Membresia> {
    const membresia: Membresia = {
      id: this.almacen.siguienteId('membresias'),
      ...datos,
      creadoEn,
    };
    this.almacen.membresias.push(membresia);
    return { ...membresia };
  }

  async obtenerPorId(id: number): Promise<MembresiaDetalle | null> {
    const membresia = this.almacen.membresias.find((candidata) => candidata.id === id);
    return membresia ? detalleMembresia(this.almacen, membresia) : null;
  }

  async listarActivasPorCliente(clienteId: number): Promise<MembresiaDetalle[]> {
    return this.almacen.membresias
      .filter((membresia) => membresia.clienteId === clienteId && membresia.estado === 'activa')
      .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio) || a.id - b.id)
      .map((membresia) => detalleMembresia(this.almacen, membresia));
  }

  async listarPorCliente(clienteId: number): Promise<MembresiaDetalle[]> {
    return this.almacen.membresias
      .filter((membresia) => membresia.clienteId === clienteId)
      .sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio) || b.id - a.id)
      .map((membresia) => detalleMembresia(this.almacen, membresia));
  }

  async marcarEstado(id: number, estado: EstadoMembresia): Promise<void> {
    const indice = this.almacen.membresias.findIndex((membresia) => membresia.id === id);
    if (indice === -1) return;
    this.almacen.membresias[indice] = { ...this.almacen.membresias[indice], estado };
  }

  async listarProximosVencimientos(
    hoy: FechaISO,
    diasAviso: number,
    limite: number,
  ): Promise<VencimientoDetalle[]> {
    const hasta = sumarDias(hoy, diasAviso);
    return this.almacen.membresias
      .filter(
        (membresia) =>
          membresia.estado === 'activa' &&
          membresia.fechaInicio <= hoy &&
          membresia.fechaFin >= hoy &&
          membresia.fechaFin <= hasta,
      )
      .sort((a, b) => a.fechaFin.localeCompare(b.fechaFin))
      .slice(0, limite)
      .map((membresia) => {
        const cliente = this.almacen.clientes.find(
          (candidato) => candidato.id === membresia.clienteId,
        );
        return {
          ...detalleMembresia(this.almacen, membresia),
          clienteNombre: cliente?.nombre ?? '',
          clienteApellidos: cliente?.apellidos ?? '',
          clienteTelefono: cliente?.telefono ?? null,
        };
      });
  }

  async ingresosEntre(desde: FechaISO, hasta: FechaISO): Promise<IngresosPorMoneda> {
    const ingresos: IngresosPorMoneda = { usd: 0, bs: 0 };
    for (const membresia of this.almacen.membresias) {
      const fecha = membresia.creadoEn.slice(0, 10);
      if (
        (membresia.estado === 'activa' || membresia.estado === 'vencida') &&
        fecha >= desde &&
        fecha <= hasta
      ) {
        const plan = this.almacen.planes.find((candidato) => candidato.id === membresia.planId);
        if (plan?.moneda === 'VES') ingresos.bs += membresia.precioPagado;
        else ingresos.usd += membresia.precioPagado;
      }
    }
    return ingresos;
  }
}

class AsistenciasEnMemoria implements AsistenciaRepository {
  constructor(private readonly almacen: AlmacenEnMemoria) {}

  async crear(datos: DatosNuevaAsistencia, creadoEn: string): Promise<Asistencia> {
    const asistencia: Asistencia = {
      id: this.almacen.siguienteId('asistencias'),
      ...datos,
      fechaHoraSalida: null,
      creadoEn,
    };
    this.almacen.asistencias.push(asistencia);
    return { ...asistencia };
  }

  async obtenerAbierta(clienteId: number, fecha: FechaISO): Promise<Asistencia | null> {
    const asistencia = this.almacen.asistencias
      .filter(
        (candidata) =>
          candidata.clienteId === clienteId &&
          candidata.fecha === fecha &&
          candidata.fechaHoraSalida === null,
      )
      .sort((a, b) => b.id - a.id)[0];
    return asistencia ? { ...asistencia } : null;
  }

  async obtenerDelDia(clienteId: number, fecha: FechaISO): Promise<Asistencia | null> {
    const asistencia = this.almacen.asistencias
      .filter(
        (candidata) => candidata.clienteId === clienteId && candidata.fecha === fecha,
      )
      .sort((a, b) => b.id - a.id)[0];
    return asistencia ? { ...asistencia } : null;
  }

  async registrarSalida(id: number, fechaHoraSalida: string): Promise<void> {
    const indice = this.almacen.asistencias.findIndex((asistencia) => asistencia.id === id);
    if (indice === -1) return;
    this.almacen.asistencias[indice] = { ...this.almacen.asistencias[indice], fechaHoraSalida };
  }

  async eliminar(id: number): Promise<void> {
    this.almacen.asistencias = this.almacen.asistencias.filter(
      (asistencia) => asistencia.id !== id,
    );
  }

  async listarPorFecha(fecha: FechaISO): Promise<AsistenciaDetalle[]> {
    return this.almacen.asistencias
      .filter((asistencia) => asistencia.fecha === fecha)
      .sort(
        (a, b) => b.fechaHoraEntrada.localeCompare(a.fechaHoraEntrada) || b.id - a.id,
      )
      .map((asistencia) => {
        const cliente = this.almacen.clientes.find(
          (candidato) => candidato.id === asistencia.clienteId,
        );
        const vigente = this.almacen.membresias
          .filter(
            (membresia) =>
              membresia.clienteId === asistencia.clienteId &&
              esMembresiaVigente(membresia, asistencia.fecha),
          )
          .sort((a, b) => b.fechaFin.localeCompare(a.fechaFin))[0];
        const plan = vigente
          ? this.almacen.planes.find((candidato) => candidato.id === vigente.planId)
          : undefined;
        return {
          ...asistencia,
          clienteNombre: cliente?.nombre ?? '',
          clienteApellidos: cliente?.apellidos ?? '',
          planNombre: plan?.nombre ?? null,
          planColor: plan?.color ?? null,
        };
      });
  }

  async listarPorCliente(clienteId: number, limite: number): Promise<Asistencia[]> {
    return this.almacen.asistencias
      .filter((asistencia) => asistencia.clienteId === clienteId)
      .sort(
        (a, b) => b.fechaHoraEntrada.localeCompare(a.fechaHoraEntrada) || b.id - a.id,
      )
      .slice(0, limite)
      .map((asistencia) => ({ ...asistencia }));
  }

  async contarPorFecha(fecha: FechaISO): Promise<number> {
    return this.almacen.asistencias.filter((asistencia) => asistencia.fecha === fecha).length;
  }

  async contarPorRango(desde: FechaISO, hasta: FechaISO): Promise<Record<FechaISO, number>> {
    const conteo: Record<FechaISO, number> = {};
    for (const asistencia of this.almacen.asistencias) {
      if (asistencia.fecha >= desde && asistencia.fecha <= hasta) {
        conteo[asistencia.fecha] = (conteo[asistencia.fecha] ?? 0) + 1;
      }
    }
    return conteo;
  }
}
