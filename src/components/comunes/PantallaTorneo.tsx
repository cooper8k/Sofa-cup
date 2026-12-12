/**
 * Esqueleto común de las pantallas de pestaña:
 *   [Cabecera del torneo]   ← cambia según `seccion` (ver CabeceraTorneo)
 *   [contenido de la pestaña]
 *   [Menú flotante (engranaje), solo en las pestañas]
 *
 * Se encarga del área segura (notch), el scroll y de que el teclado no tape
 * los campos.
 */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useEstilos, useTema, type Colores, type Fuentes } from '@/theme/tema';

import type { Vista } from '@/torneo/tipos';
import { CabeceraTorneo } from './CabeceraTorneo';
import { FondoBalones, INTENSIDAD_FONDO } from './FondoBalones';
import { MenuFlotante } from './MenuFlotante';
import { useIdioma } from '@/idioma/idioma';

export function PantallaTorneo({ seccion, children }: { seccion: Vista; children: ReactNode }) {
  const estilos = useEstilos(crearEstilos);
  const { tema } = useTema();
  const { idioma } = useIdioma();
  const enPestana = seccion !== 'jug';
  return (
    <View style={estilos.raiz}>
      {/* Balones tenues de fondo: fijos, no se mueven con el scroll */}
      <FondoBalones intensidad={INTENSIDAD_FONDO} />
      {/* En pestañas, abajo ya está la barra; Jugadores no la tiene */}
      <SafeAreaView style={estilos.capa} edges={enPestana ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={estilos.capa}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Se vuelve a montar al cambiar de estilo o idioma: en Android los textos que
            cambian de fuente o de largo conservan el ancho anterior y se cortan ("Li…") */}
        <ScrollView
          key={`${tema}-${idioma}`}
          contentContainerStyle={estilos.contenido}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          <CabeceraTorneo seccion={seccion} />
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
      </SafeAreaView>
      {enPestana && <MenuFlotante />}
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes) => StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  capa: { flex: 1 },
  contenido: {
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingBottom: 110, // que el botón flotante no tape lo último (y aire en Jugadores)
    gap: 0,
  },
});
