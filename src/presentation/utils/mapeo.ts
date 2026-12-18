import type { Cliente, DatosCliente } from '@/domain/entities/Cliente';
import type { DatosPlan, Plan } from '@/domain/entities/Plan';

export function datosClienteDesdeEntidad(cliente: Cliente): DatosCliente {
  return {
    nombre: cliente.nombre,
    apellidos: cliente.apellidos,
    telefono: cliente.telefono,
    email: cliente.email,
    fechaNacimiento: cliente.fechaNacimiento,
    contactoEmergencia: cliente.contactoEmergencia,
    notas: cliente.notas,
  };
}

export function datosPlanDesdeEntidad(plan: Plan): DatosPlan {
  return {
    nombre: plan.nombre,
    descripcion: plan.descripcion,
    precio: plan.precio,
    moneda: plan.moneda,
    duracionDias: plan.duracionDias,
    color: plan.color,
    activo: plan.activo,
  };
}
