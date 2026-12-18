import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/presentation/components/atoms/AppText';
import { IconButton } from '@/presentation/components/atoms/IconButton';
import { AppHeader } from '@/presentation/components/molecules/AppHeader';
import { EmptyState } from '@/presentation/components/molecules/EmptyState';
import { ErrorState } from '@/presentation/components/molecules/ErrorState';
import { LoadingState } from '@/presentation/components/molecules/LoadingState';
import { PlanCard } from '@/presentation/components/molecules/PlanCard';
import { Screen } from '@/presentation/components/templates/Screen';
import { usePlanes } from '@/presentation/hooks/usePlanes';
import { colors } from '@/presentation/theme/tokens';

export default function PlanesScreen() {
  const router = useRouter();
  const { datos: planes, cargando, error, recargar } = usePlanes(true);
  const activos = planes.filter((plan) => plan.activo).length;

  return (
    <Screen edges={['top']} contentContainerStyle={styles.contenido}>
      <AppHeader
        titulo="Planes"
        eyebrow="Catálogo"
        subtitulo={
          cargando && planes.length === 0
            ? 'Cargando planes...'
            : `${activos} ${activos === 1 ? 'plan activo' : 'planes activos'} · ${planes.length} en total`
        }
        accionDerecha={
          <IconButton
            icono="add"
            etiquetaAccesible="Nuevo plan"
            onPress={() => router.push('/plan/nuevo')}
            fondo={colors.accent}
            color={colors.accentText}
            borde={colors.accent}
            tamano={46}
            tamanoIcono={24}
          />
        }
      />

      {cargando && planes.length === 0 ? (
        <LoadingState />
      ) : error && planes.length === 0 ? (
        <ErrorState mensaje={error} onReintentar={recargar} />
      ) : planes.length === 0 ? (
        <EmptyState
          icono="pricetags-outline"
          titulo="Aún no hay planes"
          mensaje="Crea el primer plan para poder asignar membresías a tus clientes."
          accion={{ etiqueta: 'Crear plan', icono: 'add', onPress: () => router.push('/plan/nuevo') }}
        />
      ) : (
        <>
          <View style={styles.lista}>
            {planes.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                onPress={() =>
                  router.push({ pathname: '/plan/editar/[id]', params: { id: String(plan.id) } })
                }
              />
            ))}
          </View>
          <AppText variant="small" color="textSubtle" align="center">
            Toca un plan para editarlo o desactivarlo.
          </AppText>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  contenido: {
    gap: 14,
  },
  lista: {
    gap: 12,
  },
});
