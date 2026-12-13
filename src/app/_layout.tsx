/**
 * Layout raíz de la app.
 *
 *  1. Activa `localStorage` en iOS/Android (expo-sqlite) para guardar el torneo
 *     (en web no hace falta: ver `src/torneo/activar-almacenamiento.*`).
 *  2. Carga las fuentes (Saira para Estadio, Outfit para Claro y Oscuro) y mantiene el splash nativo hasta que estén
 *     listas; luego muestra la pantalla de carga animada (logo S-CUP).
 *  3. Envuelve todo en <IdiomaProvider> (español / inglés), <TemaProvider> (estilo Estadio / Claro / Oscuro) y
 *     <TorneoProvider> (estado compartido).
 *  4. Define la navegación: las pestañas `(tabs)`, la pantalla `jugadores`
 *     y las pantallas modales `resultados`, `torneos` y `respaldo`.
 */
// Debe ir antes que cualquier código que lea el almacenamiento
import '@/torneo/activar-almacenamiento';

import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { Outfit_700Bold } from '@expo-google-fonts/outfit/700Bold';
import { Outfit_800ExtraBold } from '@expo-google-fonts/outfit/800ExtraBold';
import { Saira_400Regular } from '@expo-google-fonts/saira/400Regular';
import { Saira_600SemiBold } from '@expo-google-fonts/saira/600SemiBold';
import { SairaCondensed_600SemiBold } from '@expo-google-fonts/saira-condensed/600SemiBold';
import { SairaCondensed_700Bold } from '@expo-google-fonts/saira-condensed/700Bold';
import { SairaCondensed_800ExtraBold } from '@expo-google-fonts/saira-condensed/800ExtraBold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { Aviso } from '@/components/comunes/Aviso';
import { Bienvenida } from '@/components/comunes/Bienvenida';
import { FUENTES_BALONES } from '@/components/comunes/FondoBalones';
import { PantallaCarga } from '@/components/comunes/PantallaCarga';
import { TorneoProvider, useTorneo } from '@/torneo/TorneoContext';
import { TemaProvider, useTema } from '@/theme/tema';
import { IdiomaProvider } from '@/idioma/idioma';

// El splash nativo (solo fondo oscuro) se queda hasta que carguen las fuentes
SplashScreen.preventAutoHideAsync();

/** Pantalla de inicio (crear / continuar torneo), al abrir la app. */
function Inicio({ enfocar }: { enfocar: boolean }) {
  const { enInicio } = useTorneo();
  return enInicio ? <Bienvenida enfocar={enfocar} /> : null;
}

export default function RootLayout() {
  const [cargadas, error] = useFonts({
    Saira_400Regular,
    Saira_600SemiBold,
    SairaCondensed_600SemiBold,
    SairaCondensed_700Bold,
    SairaCondensed_800ExtraBold,
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
    // Íconos (Ionicons y los diseños de balón del fondo): listos desde el inicio
    ...FUENTES_BALONES,
  });

  // Pantalla de carga S-CUP: visible hasta que termina su animación
  const [cargando, setCargando] = useState(true);
  const terminarCarga = useCallback(() => setCargando(false), []);

  useEffect(() => {
    if (cargadas || error) SplashScreen.hideAsync();
  }, [cargadas, error]);

  // Si las fuentes fallan seguimos igual, con la fuente del sistema
  if (!cargadas && !error) return null;

  return (
    <IdiomaProvider>
      <TemaProvider>
        <Navegacion cargando={cargando} terminarCarga={terminarCarga} />
      </TemaProvider>
    </IdiomaProvider>
  );
}

/** Navegación y capas globales, con los colores del estilo elegido. */
function Navegacion({ cargando, terminarCarga }: { cargando: boolean; terminarCarga: () => void }) {
  const { colores, oscuro } = useTema();

  // Tema de navegación con nuestros colores (evita destellos de otro color)
  const temaNavegacion = useMemo(() => {
    const base = oscuro ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colores.fondo,
        card: colores.panel1,
        border: colores.linea,
        primary: colores.lima,
        text: colores.tinta,
      },
    };
  }, [colores, oscuro]);

  // Fondo de la vista nativa raíz (se ve un instante al abrir modales)
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colores.fondo).catch(() => {});
  }, [colores.fondo]);

  return (
    <ThemeProvider value={temaNavegacion}>
      <TorneoProvider>
        <StatusBar style={oscuro ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="jugadores" />
          <Stack.Screen name="resultados" options={{ presentation: 'modal' }} />
          <Stack.Screen name="torneos" options={{ presentation: 'modal' }} />
          <Stack.Screen name="respaldo" options={{ presentation: 'modal' }} />
        </Stack>
        {/* Al abrir: crear un torneo nuevo o continuar el último */}
        <Inicio enfocar={!cargando} />
        {/* Mensajes cortos, por encima de todas las pantallas */}
        <Aviso />
        {/* Logo de entrada, encima de todo; se desmonta al terminar */}
        {cargando && <PantallaCarga alTerminar={terminarCarga} />}
      </TorneoProvider>
    </ThemeProvider>
  );
}
