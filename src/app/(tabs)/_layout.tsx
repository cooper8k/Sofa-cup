/**
 * Barra de pestañas inferior: Liga · Fixture · Eliminatoria · Jugadores.
 *
 * La app recuerda la última pestaña usada (campo `vista` del torneo) y,
 * al abrir, salta a ella.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Tabs } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import type { Vista } from '@/torneo/tipos';
import { useTorneo } from '@/torneo/TorneoContext';
import { colores, fuentes } from '@/theme/tema';

/** Nombre de archivo de cada pestaña → valor de `vista` guardado. */
const VISTA_DE_RUTA: Record<string, Vista> = {
  index: 'liga',
  fixture: 'fix',
  eliminatoria: 'copa',
  jugadores: 'jug',
};

/** Íconos vectoriales (Ionicons): relleno si la pestaña está activa, contorno si no. */
type NombreIcono = ComponentProps<typeof Ionicons>['name'];
function icono(activo: NombreIcono, inactivo: NombreIcono) {
  return function Icono({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Ionicons name={focused ? activo : inactivo} size={size} color={color as string} />;
  };
}

export default function TabsLayout() {
  const { torneo, cambiarVista } = useTorneo();
  // Se lee una sola vez, antes de que el foco de "Liga" la sobrescriba
  const [vistaInicial] = useState(torneo.vista);

  useEffect(() => {
    if (vistaInicial === 'fix') router.navigate('/fixture');
    else if (vistaInicial === 'copa') router.navigate('/eliminatoria');
    else if (vistaInicial === 'jug') router.navigate('/jugadores');
  }, [vistaInicial]);

  return (
    <Tabs
      screenListeners={({ route }) => ({
        // Guardar la pestaña cada vez que se entra a ella
        focus: () => cambiarVista(VISTA_DE_RUTA[route.name] ?? 'liga'),
      })}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colores.cian,
        tabBarInactiveTintColor: colores.apagado,
        tabBarStyle: { backgroundColor: colores.panel1, borderTopColor: colores.linea },
        tabBarLabelStyle: {
          fontFamily: fuentes.condensadaNegra,
          fontSize: 13,
          textTransform: 'uppercase',
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Liga', tabBarIcon: icono('podium', 'podium-outline') }} />
      <Tabs.Screen name="fixture" options={{ title: 'Fixture', tabBarIcon: icono('calendar', 'calendar-outline') }} />
      <Tabs.Screen name="eliminatoria" options={{ title: 'Eliminatoria', tabBarIcon: icono('trophy', 'trophy-outline') }} />
      <Tabs.Screen name="jugadores" options={{ title: 'Jugadores', tabBarIcon: icono('people', 'people-outline') }} />
    </Tabs>
  );
}
