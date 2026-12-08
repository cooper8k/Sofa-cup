/**
 * Barra de pestañas inferior: Liga · Fixture · Eliminatoria.
 *
 * La app recuerda la última pestaña usada (campo `vista` del torneo) y,
 * al abrir, salta a ella.
 */
import { router, Tabs } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, type ColorValue } from 'react-native';

import type { Vista } from '@/torneo/tipos';
import { useTorneo } from '@/torneo/TorneoContext';
import { colores, fuentes } from '@/theme/tema';

/** Nombre de archivo de cada pestaña → valor de `vista` guardado. */
const VISTA_DE_RUTA: Record<string, Vista> = { index: 'liga', fixture: 'fix', eliminatoria: 'copa' };

/** Ícono simple con un carácter (evita sumar una librería de íconos). */
function icono(simbolo: string) {
  return function Icono({ color }: { color: ColorValue }) {
    return <Text style={{ color, fontSize: 20 }}>{simbolo}</Text>;
  };
}

export default function TabsLayout() {
  const { torneo, cambiarVista } = useTorneo();
  // Se lee una sola vez, antes de que el foco de "Liga" la sobrescriba
  const [vistaInicial] = useState(torneo.vista);

  useEffect(() => {
    if (vistaInicial === 'fix') router.navigate('/fixture');
    else if (vistaInicial === 'copa') router.navigate('/eliminatoria');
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
          fontStyle: 'italic',
          fontSize: 13,
          textTransform: 'uppercase',
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Liga', tabBarIcon: icono('☰') }} />
      <Tabs.Screen name="fixture" options={{ title: 'Fixture', tabBarIcon: icono('📅') }} />
      <Tabs.Screen name="eliminatoria" options={{ title: 'Eliminatoria', tabBarIcon: icono('🏆') }} />
    </Tabs>
  );
}
