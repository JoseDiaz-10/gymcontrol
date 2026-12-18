import type { AsistenciaDetalle } from '@/domain/entities/Asistencia';
import {
  DIAS_AVISO_VENCIMIENTO,
  type VencimientoDetalle,
} from '@/domain/entities/Membresia';
import type { IngresosPorMoneda } from '@/domain/entities/Plan';
import type { AsistenciaRepository } from '@/domain/repositories/AsistenciaRepository';
import type { ClienteRepository } from '@/domain/repositories/ClienteRepository';
import type { MembresiaRepository } from '@/domain/repositories/MembresiaRepository';
import type { PlanRepository } from '@/domain/repositories/PlanRepository';
import type { FechaISO } from '@/domain/utils/fecha';
import {
  diferenciaDias,
  hoyISO,
  primerDiaDelMes,
  sumarDias,
  ultimoDiaDelMes,
} from '@/domain/utils/fecha';

export interface DiaAsistencia {
  fecha: FechaISO;
  total: number;
}

export interface ResumenDashboard {
  totalClientes: number;
  clientesVigentes: number;
  clientesPorVencer: number;
  clientesSinPlan: number;
  asistenciasHoy: number;
  asistenciasAyer: number;
  enGimnasioAhora: number;
  ingresosMes: IngresosPorMoneda;
  planesActivos: number;
  asistenciasSemana: DiaAsistencia[];
  proximosVencimientos: VencimientoDetalle[];
  presentes: AsistenciaDetalle[];
}

export class ObtenerResumenDashboard {
  constructor(
    private readonly clientes: ClienteRepository,
    private readonly planes: PlanRepository,
    private readonly membresias: MembresiaRepository,
    private readonly asistencias: AsistenciaRepository,
  ) {}

  async ejecutar(ahora: Date = new Date()): Promise<ResumenDashboard> {
    const hoy = hoyISO(ahora);
    const ayer = sumarDias(hoy, -1);
    const inicioSemana = sumarDias(hoy, -6);

    const [
      clientes,
      planes,
      asistenciasHoy,
      asistenciasAyer,
      conteoSemana,
      proximosVencimientos,
      ingresosMes,
      asistenciasFecha,
    ] = await Promise.all([
      this.clientes.listar(hoy),
      this.planes.listar(hoy, false),
      this.asistencias.contarPorFecha(hoy),
      this.asistencias.contarPorFecha(ayer),
      this.asistencias.contarPorRango(inicioSemana, hoy),
      this.membresias.listarProximosVencimientos(hoy, DIAS_AVISO_VENCIMIENTO, 5),
      this.membresias.ingresosEntre(primerDiaDelMes(ahora), ultimoDiaDelMes(ahora)),
      this.asistencias.listarPorFecha(hoy),
    ]);

    const clientesVigentes = clientes.filter((cliente) => cliente.membresiaVigente !== null).length;
    const clientesPorVencer = clientes.filter(
      (cliente) =>
        cliente.membresiaVigente !== null &&
        diferenciaDias(hoy, cliente.membresiaVigente.fechaFin) <= DIAS_AVISO_VENCIMIENTO,
    ).length;

    const asistenciasSemana: DiaAsistencia[] = [];
    for (let i = 6; i >= 0; i--) {
      const fecha = sumarDias(hoy, -i);
      asistenciasSemana.push({ fecha, total: conteoSemana[fecha] ?? 0 });
    }

    const presentes = asistenciasFecha.filter(
      (asistencia) => asistencia.fechaHoraSalida === null,
    );

    return {
      totalClientes: clientes.length,
      clientesVigentes,
      clientesPorVencer,
      clientesSinPlan: clientes.length - clientesVigentes,
      asistenciasHoy,
      asistenciasAyer,
      enGimnasioAhora: presentes.length,
      ingresosMes,
      planesActivos: planes.filter((plan) => plan.activo).length,
      asistenciasSemana,
      proximosVencimientos,
      presentes,
    };
  }
}
