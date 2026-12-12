/**
 * Mensaje corto flotante ("Guardado ✓", "Revisa el marcador"...).
 * Lee el texto de `useTorneo().aviso`, que se borra solo a los 2,5 s.
 */
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTorneo } from '@/torneo/TorneoContext';
import { useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

export function Aviso() {
  const estilos = useEstilos(crearEstilos);
  const { aviso } = useTorneo();
  const { top } = useSafeAreaInsets();
  if (!aviso) return null;
  return (
    <View
      pointerEvents="none"
      style={[estilos.contenedor, { top: top + 8 }]}
      accessibilityLiveRegion="polite">
      <Text style={estilos.texto}>{aviso}</Text>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  contenedor: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 100,
  },
  texto: {
    backgroundColor: colores.panel2,
    borderRadius: forma.suave(10),
    borderWidth: 1,
    borderColor: colores.lima,
    color: colores.lima,
    fontFamily: fuentes.textoSemi,
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
    overflow: 'hidden',
  },
});
