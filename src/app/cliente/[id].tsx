import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { nombreCompleto } from '@/domain/entities/Cliente';
import { diferenciaDias, hoyISO } from '@/domain/utils/fecha';
import { AppText } from '@/presentation/components/atoms/AppText';
import { Avatar } from '@/presentation/components/atoms/Avatar';
import { Badge } from '@/presentation/components/atoms/Badge';
import { Button } from '@/presentation/components/atoms/Button';
import { Card } from '@/presentation/components/atoms/Card';
import { Divider } from '@/presentation/components/atoms/Divider';
import { IconButton } from '@/presentation/components/atoms/IconButton';
import { ProgressBar } from '@/presentation/components/atoms/ProgressBar';
import { AppHeader } from '@/presentation/components/molecules/AppHeader';
import { Banner, type TonoBanner } from '@/presentation/components/molecules/Banner';
import { ConfirmDialog } from '@/presentation/components/molecules/ConfirmDialog';
import { ErrorState } from '@/presentation/components/molecules/ErrorState';
import { LoadingState } from '@/presentation/components/molecules/LoadingState';
import { MembresiaItem } from '@/presentation/components/molecules/MembresiaItem';
import { SectionHeader } from '@/presentation/components/molecules/SectionHeader';
import { Screen } from '@/presentation/components/templates/Screen';
import { useClienteDetalle } from '@/presentation/hooks/useClienteDetalle';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { colors } from '@/presentation/theme/tokens';
import { estadoMembresiaUI } from '@/presentation/utils/estado';
import { mensajeDeError } from '@/presentation/utils/errores';
import {
  edadDesde,
  formatearFechaCorta,
  formatearFechaNumerica,
  formatearHora,
  formatearMoneda,
  formatearTelefono,
  textoDiasRestantes,
} from '@/presentation/utils/formatters';

export default function DetalleClienteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clienteId = Number(id);
  const router = useRouter();
  const hoy = hoyISO();
  const anioActual = new Date().getFullYear();
  const { datos, cargando, error, recargar } = useClienteDetalle(clienteId);
  const { cancelarMembresia, eliminarCliente } = useServicios();

  const [dialogo, setDialogo] = useState<'cancelar' | 'eliminar' | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [aviso, setAviso] = useState<{ tono: TonoBanner; texto: string } | null>(null);

  const volver = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/clientes');
  };

  const cancelarMembresiaActual = async () => {
    setProcesando(true);
    try {
      const resultado = await cancelarMembresia.ejecutar(clienteId);
      setAviso({
        tono: 'success',
        texto:
          resultado.canceladas > 0
            ? 'Membresía cancelada. El cliente ya no tiene acceso.'
            : 'No había membresías activas por cancelar.',
      });
      setDialogo(null);
      recargar();
    } catch (fallo) {
      setAviso({ tono: 'danger', texto: mensajeDeError(fallo) });
      setDialogo(null);
    } finally {
      setProcesando(false);
    }
  };

  const eliminar = async () => {
    setProcesando(true);
    try {
      await eliminarCliente.ejecutar(clienteId);
      setDialogo(null);
      volver();
    } catch (fallo) {
      setAviso({ tono: 'danger', texto: mensajeDeError(fallo) });
      setDialogo(null);
    } finally {
      setProcesando(false);
    }
  };

  if (!datos && cargando) {
    return (
      <Screen edges={['top', 'bottom']}>
        <AppHeader titulo="Perfil del cliente" onBack={volver} />
        <LoadingState />
      </Screen>
    );
  }

  if (!datos && error) {
    return (
      <Screen edges={['top', 'bottom']}>
        <AppHeader titulo="Perfil del cliente" onBack={volver} />
        <ErrorState mensaje={error} onReintentar={recargar} />
      </Screen>
    );
  }

  if (!datos) return null;

  const {
    cliente,
    membresiaVigente,
    proximaMembresia,
    membresiasActivas,
    historialMembresias,
    asistencias,
  } = datos;
  const tieneActivas = membresiasActivas.length > 0;
  const estadoVigente = membresiaVigente ? estadoMembresiaUI(membresiaVigente, hoy) : null;
  const diasRestantes = membresiaVigente ? diferenciaDias(hoy, membresiaVigente.fechaFin) : null;
  const totalDias = membresiaVigente
    ? diferenciaDias(membresiaVigente.fechaInicio, membresiaVigente.fechaFin) + 1
    : 0;
  const transcurridos = membresiaVigente
    ? Math.max(0, diferenciaDias(membresiaVigente.fechaInicio, hoy))
    : 0;
  const progreso = totalDias > 0 ? (transcurridos + 1) / totalDias : 0;

  return (
    <Screen edges={['top', 'bottom']} contentContainerStyle={styles.contenido}>
      <AppHeader
        titulo="Perfil del cliente"
        onBack={volver}
        accionDerecha={
          <IconButton
            icono="create-outline"
            etiquetaAccesible="Editar cliente"
            onPress={() =>
              router.push({ pathname: '/cliente/editar/[id]', params: { id: String(clienteId) } })
            }
          />
        }
      />

      {aviso ? (
        <Banner mensaje={aviso.texto} tono={aviso.tono} onCerrar={() => setAviso(null)} />
      ) : null}

      <Card padding={18}>
        <View style={styles.perfilFila}>
          <Avatar nombre={cliente.nombre} apellidos={cliente.apellidos} tamano={64} />
          <View style={styles.perfilInfo}>
            <AppText variant="title" numberOfLines={2} style={styles.perfilNombre}>
              {nombreCompleto(cliente)}
            </AppText>
            <AppText variant="small" color="textMuted">
              Cliente desde {formatearFechaCorta(cliente.creadoEn.slice(0, 10), anioActual)}
            </AppText>
            <View style={styles.badges}>
              {estadoVigente ? (
                <Badge etiqueta={estadoVigente.texto} tono={estadoVigente.tono} punto />
              ) : (
                <Badge etiqueta="Sin plan" tono="danger" />
              )}
            </View>
          </View>
        </View>
      </Card>

      <View style={styles.seccion}>
        <SectionHeader titulo="Membresía" />
        {membresiaVigente ? (
          <Card acento={membresiaVigente.planColor} padding={18}>
            <View style={styles.membresiaFila}>
              <View style={styles.membresiaInfo}>
                <AppText variant="caption" color="textMuted">
                  Plan actual
                </AppText>
                <AppText variant="heading">{membresiaVigente.planNombre}</AppText>
              </View>
              <Badge
                etiqueta={estadoVigente?.texto ?? 'Vigente'}
                tono={estadoVigente?.tono ?? 'success'}
              />
            </View>

            <View style={styles.vigenciaFila}>
              <AppText
                variant="small"
                color={diasRestantes !== null && diasRestantes <= 7 ? 'warning' : 'textMuted'}
              >
                {diasRestantes !== null ? textoDiasRestantes(diasRestantes) : ''}
              </AppText>
              <AppText variant="small" color="textSubtle">
                {formatearFechaCorta(membresiaVigente.fechaInicio)} –{' '}
                {formatearFechaCorta(membresiaVigente.fechaFin)}
              </AppText>
            </View>

            <View style={styles.progreso}>
              <ProgressBar valor={progreso} color={membresiaVigente.planColor} />
            </View>

            <View style={styles.membresiaPie}>
              <AppText variant="small" color="textSubtle">
                Día {Math.min(transcurridos + 1, totalDias)} de {totalDias}
              </AppText>
              <AppText variant="small" color="textMuted">
                Pagado: {formatearMoneda(membresiaVigente.precioPagado, membresiaVigente.planMoneda)}
              </AppText>
            </View>

            {proximaMembresia ? (
              <>
                <Divider style={styles.divisor} />
                <View style={styles.proximaFila}>
                  <Ionicons name="calendar-outline" size={16} color={colors.info} />
                  <AppText variant="small" color="textMuted" style={styles.proximaTexto}>
                    Renovación programada: {proximaMembresia.planNombre} del{' '}
                    {formatearFechaCorta(proximaMembresia.fechaInicio)} al{' '}
                    {formatearFechaCorta(proximaMembresia.fechaFin)}
                  </AppText>
                </View>
              </>
            ) : null}
          </Card>
        ) : proximaMembresia ? (
          <Card acento={proximaMembresia.planColor} padding={18}>
            <AppText variant="caption" color="textMuted">
              Membresía programada
            </AppText>
            <AppText variant="heading">{proximaMembresia.planNombre}</AppText>
            <AppText variant="small" color="textMuted" style={styles.margenSuperior}>
              Inicia el {formatearFechaCorta(proximaMembresia.fechaInicio)} y termina el{' '}
              {formatearFechaCorta(proximaMembresia.fechaFin)}.
            </AppText>
          </Card>
        ) : (
          <Card padding={18}>
            <View style={styles.sinMembresiaFila}>
              <View style={styles.sinMembresiaIcono}>
                <Ionicons name="alert-circle-outline" size={22} color={colors.danger} />
              </View>
              <View style={styles.sinMembresiaTexto}>
                <AppText variant="bodyStrong">Sin membresía activa</AppText>
                <AppText variant="small" color="textMuted">
                  Asigna un plan para habilitar el registro de asistencia.
                </AppText>
              </View>
            </View>
          </Card>
        )}
      </View>

      <View style={styles.acciones}>
        <Button
          titulo={tieneActivas ? 'Renovar / cambiar plan' : 'Asignar plan'}
          icono="card-outline"
          anchoCompleto
          onPress={() =>
            router.push({ pathname: '/cliente/membresia/[id]', params: { id: String(clienteId) } })
          }
        />
        {tieneActivas ? (
          <Button
            titulo="Cancelar membresía"
            variante="danger"
            icono="close-circle"
            anchoCompleto
            onPress={() => setDialogo('cancelar')}
          />
        ) : null}
      </View>

      <View style={styles.seccion}>
        <SectionHeader titulo="Información personal" />
        <Card padding={16}>
          <FilaDato
            icono="call-outline"
            etiqueta="Teléfono"
            valor={formatearTelefono(cliente.telefono)}
          />
          <Divider />
          <FilaDato
            icono="mail-outline"
            etiqueta="Correo"
            valor={cliente.email ?? 'Sin correo registrado'}
          />
          <Divider />
          <FilaDato
            icono="calendar-outline"
            etiqueta="Fecha de nacimiento"
            valor={
              cliente.fechaNacimiento
                ? `${formatearFechaNumerica(cliente.fechaNacimiento)} · ${edadDesde(cliente.fechaNacimiento)} años`
                : 'Sin registrar'
            }
          />
          <Divider />
          <FilaDato
            icono="call-outline"
            etiqueta="Contacto de emergencia"
            valor={cliente.contactoEmergencia ?? 'Sin registrar'}
          />
          {cliente.notas ? (
            <>
              <Divider />
              <FilaDato icono="document-text-outline" etiqueta="Notas" valor={cliente.notas} />
            </>
          ) : null}
        </Card>
      </View>

      <View style={styles.seccion}>
        <SectionHeader titulo="Historial de membresías" />
        <Card padding={14}>
          {historialMembresias.length === 0 ? (
            <AppText variant="small" color="textMuted">
              Sin membresías registradas.
            </AppText>
          ) : (
            historialMembresias.map((membresia, indice) => (
              <View key={membresia.id}>
                {indice > 0 ? <Divider /> : null}
                <MembresiaItem membresia={membresia} hoy={hoy} />
              </View>
            ))
          )}
        </Card>
      </View>

      <View style={styles.seccion}>
        <SectionHeader titulo="Últimas asistencias" />
        <Card padding={14}>
          {asistencias.length === 0 ? (
            <AppText variant="small" color="textMuted">
              Sin asistencias registradas.
            </AppText>
          ) : (
            asistencias.map((asistencia, indice) => (
              <View key={asistencia.id}>
                {indice > 0 ? <Divider /> : null}
                <View style={styles.asistenciaFila}>
                  <View style={styles.asistenciaIcono}>
                    <Ionicons name="barbell-outline" size={16} color={colors.textMuted} />
                  </View>
                  <View style={styles.asistenciaInfo}>
                    <AppText variant="bodyStrong">
                      {formatearFechaCorta(asistencia.fecha, anioActual)}
                    </AppText>
                    <AppText variant="small" color="textMuted">
                      {asistencia.fechaHoraSalida
                        ? `${formatearHora(asistencia.fechaHoraEntrada)} – ${formatearHora(asistencia.fechaHoraSalida)}`
                        : `Entrada ${formatearHora(asistencia.fechaHoraEntrada)}`}
                    </AppText>
                  </View>
                  {asistencia.fechaHoraSalida === null && asistencia.fecha === hoy ? (
                    <Badge etiqueta="Dentro" tono="accent" punto />
                  ) : null}
                </View>
              </View>
            ))
          )}
        </Card>
      </View>

      <Button
        titulo="Eliminar cliente"
        variante="danger"
        icono="trash-outline"
        anchoCompleto
        onPress={() => setDialogo('eliminar')}
        style={styles.eliminar}
      />

      <ConfirmDialog
        visible={dialogo === 'cancelar'}
        titulo="¿Cancelar membresía?"
        mensaje={`Se cancelarán la membresía vigente y las renovaciones programadas de ${nombreCompleto(cliente)}. El cliente quedará sin acceso hasta que se asigne un nuevo plan.`}
        textoConfirmar="Sí, cancelar"
        peligro
        cargando={procesando}
        onConfirmar={cancelarMembresiaActual}
        onCancelar={() => setDialogo(null)}
      />
      <ConfirmDialog
        visible={dialogo === 'eliminar'}
        titulo="¿Eliminar cliente?"
        mensaje={`Se eliminará a ${nombreCompleto(cliente)} junto con su historial de membresías y asistencias. Esta acción no se puede deshacer.`}
        textoConfirmar="Eliminar"
        peligro
        cargando={procesando}
        onConfirmar={eliminar}
        onCancelar={() => setDialogo(null)}
      />
    </Screen>
  );
}

function FilaDato({
  icono,
  etiqueta,
  valor,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  etiqueta: string;
  valor: string;
}) {
  return (
    <View style={styles.datoFila}>
      <Ionicons name={icono} size={17} color={colors.textSubtle} style={styles.datoIcono} />
      <View style={styles.datoInfo}>
        <AppText variant="caption" color="textSubtle">
          {etiqueta}
        </AppText>
        <AppText variant="bodyMedium">{valor}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenido: {
    gap: 16,
  },
  perfilFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  perfilInfo: {
    flex: 1,
    gap: 3,
  },
  perfilNombre: {
    fontSize: 28,
    lineHeight: 30,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  seccion: {
    gap: 10,
  },
  membresiaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  membresiaInfo: {
    flex: 1,
  },
  vigenciaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 10,
  },
  progreso: {
    marginVertical: 8,
  },
  membresiaPie: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  divisor: {
    marginVertical: 12,
  },
  proximaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proximaTexto: {
    flex: 1,
  },
  margenSuperior: {
    marginTop: 4,
  },
  sinMembresiaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sinMembresiaIcono: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sinMembresiaTexto: {
    flex: 1,
    gap: 2,
  },
  acciones: {
    gap: 10,
  },
  datoFila: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 9,
  },
  datoIcono: {
    marginTop: 2,
  },
  datoInfo: {
    flex: 1,
    gap: 1,
  },
  asistenciaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  asistenciaIcono: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  asistenciaInfo: {
    flex: 1,
    gap: 1,
  },
  eliminar: {
    marginTop: 8,
  },
});
