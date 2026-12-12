/**
 * Barra de pestañas inferior: Liga · Fixture · Eliminatoria · Estadísticas.
 *
 * Jugadores y Mis torneos se abren desde el menú flotante (engranaje).
 *
 * La app recuerda la última pestaña usada (campo `vista` del torneo) y,
 * al abrir, salta a ella.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Tabs } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { Text, type ColorValue } from 'react-native';

import type { Vista } from '@/torneo/tipos';
import { useTorneo } from '@/torneo/TorneoContext';
import { useTema } from '@/theme/tema';
import { useIdioma } from '@/idioma/idioma';

/** Nombre de archivo de cada pestaña → valor de `vista` guardado. */
const VISTA_DE_RUTA: Record<string, Vista> = {
  index: 'liga',
  fixture: 'fix',
  eliminatoria: 'copa',
  estadisticas: 'stats',
};

/** Íconos vectoriales (Ionicons): relleno si la pestaña está activa, contorno si no. */
type NombreIcono = ComponentProps<typeof Ionicons>['name'];
function icono(activo: NombreIcono, inactivo: NombreIcono) {
  return function Icono({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Ionicons name={focused ? activo : inactivo} size={size} color={color as string} />;
  };
}

/**
 * Texto de cada pestaña, con la tipografía del estilo elegido.
 *
 * Se vuelve a montar al cambiar de estilo (`key={tema}` abajo): en Android
 * un texto que cambia de fuente conserva el ancho medido con la anterior, y
 * al pasar de Saira Condensed a Inter (más ancha) quedaba cortado ("Li…").
 */
function EtiquetaPestana({ color, children }: { color: ColorValue; children: string }) {
  const { fuentes } = useTema();
  const sobria = fuentes.mayusculas === 'none';
  return (
    <Text
      numberOfLines={1}
      style={{
        color,
        textAlign: 'center',
        fontFamily: sobria ? fuentes.textoSemi : fuentes.condensadaNegra,
        fontSize: sobria ? 12 : 13,
        textTransform: fuentes.mayusculas,
      }}>
      {children}
    </Text>
  );
}

export default function TabsLayout() {
  const { tema, colores, forma } = useTema();
  const { torneo, cambiarVista } = useTorneo();
  const { t: tx, idioma } = useIdioma();
  // Se lee una sola vez, antes de que el foco de "Liga" la sobrescriba
  const [vistaInicial] = useState(torneo.vista);

  useEffect(() => {
    if (vistaInicial === 'fix') router.navigate('/fixture');
    else if (vistaInicial === 'copa') router.navigate('/eliminatoria');
    else if (vistaInicial === 'stats') router.navigate('/estadisticas');
    else if (vistaInicial === 'jug') router.push('/jugadores');
  }, [vistaInicial]);

  return (
    <Tabs
      screenListeners={({ route }) => ({
        // Guardar la pestaña cada vez que se entra a ella
        focus: () => cambiarVista(VISTA_DE_RUTA[route.name] ?? 'liga'),
      })}
      screenOptions={{
        headerShown: false,
        // Clásico: cian; Día/Noche: el acento principal (rosado), como las pestañas del diseño neón
        tabBarActiveTintColor: forma.redondeada ? colores.lima : colores.cian,
        tabBarInactiveTintColor: colores.apagado,
        tabBarStyle: { backgroundColor: colores.panel1, borderTopColor: colores.linea },
        tabBarLabel: ({ color, children }) => (
          <EtiquetaPestana key={`${tema}-${idioma}`} color={color}>
            {children}
          </EtiquetaPestana>
        ),
      }}>
      <Tabs.Screen name="index" options={{ title: tx.pestanas.liga, tabBarIcon: icono('podium', 'podium-outline') }} />
      <Tabs.Screen name="fixture" options={{ title: tx.pestanas.fixture, tabBarIcon: icono('calendar', 'calendar-outline') }} />
      <Tabs.Screen name="eliminatoria" options={{ title: tx.pestanas.eliminatoria, tabBarIcon: icono('trophy', 'trophy-outline') }} />
      <Tabs.Screen name="estadisticas" options={{ title: tx.pestanas.estadisticas, tabBarIcon: icono('stats-chart', 'stats-chart-outline') }} />
    </Tabs>
  );
}
