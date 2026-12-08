/**
 * Esqueleto común de las tres pestañas:
 *   [Cabecera del torneo]   ← cambia según `seccion` (ver CabeceraTorneo)
 *   [contenido de la pestaña]
 *   [Herramientas: exportar / importar / borrar]
 *
 * Se encarga del área segura (notch), el scroll y de que el teclado no tape
 * los campos.
 */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Vista } from '@/torneo/tipos';
import { colores } from '@/theme/tema';

import { CabeceraTorneo } from './CabeceraTorneo';
import { FondoBalones, INTENSIDAD_FONDO } from './FondoBalones';
import { Herramientas } from './Herramientas';

export function PantallaTorneo({ seccion, children }: { seccion: Vista; children: ReactNode }) {
  return (
    <View style={estilos.raiz}>
      {/* Balones tenues de fondo: fijos, no se mueven con el scroll */}
      <FondoBalones intensidad={INTENSIDAD_FONDO} />
      {/* Solo el borde superior: abajo ya está la barra de pestañas */}
      <SafeAreaView style={estilos.capa} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={estilos.capa}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={estilos.contenido}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          <CabeceraTorneo seccion={seccion} />
          {children}
          <Herramientas />
        </ScrollView>
      </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  capa: { flex: 1 },
  contenido: {
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingBottom: 48,
    gap: 0,
  },
});
