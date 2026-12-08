/**
 * Pantalla modal "Resultados".
 *
 *   /resultados?modo=fixture  → calendario completo del fixture
 *   /resultados?modo=manual   → partidos anotados a mano
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FondoBalones, INTENSIDAD_FONDO } from '@/components/comunes/FondoBalones';
import { ListaJornadas } from '@/components/fixture/ListaJornadas';
import { ListaPartidosManuales } from '@/components/liga/ListaPartidosManuales';
import { TituloSeccion } from '@/components/ui/Tarjeta';
import { useTorneo } from '@/torneo/TorneoContext';
import { colores, fuentes } from '@/theme/tema';

export default function ResultadosScreen() {
  const { modo } = useLocalSearchParams<{ modo?: string }>();
  const { torneo } = useTorneo();
  const esFixture = modo !== 'manual';

  const hayAlgo = esFixture ? !!torneo.fixture : torneo.partidos.some((m) => !m.fx);

  const cerrar = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={estilos.raiz}>
      <FondoBalones intensidad={INTENSIDAD_FONDO} />
      {/* Encabezado fijo con botón de cerrar */}
      <View style={estilos.encabezado}>
        <View style={{ flex: 1 }}>
          <TituloSeccion texto={esFixture ? 'Resultados del fixture' : 'Resultados manuales'} />
        </View>
        <Pressable onPress={cerrar} accessibilityRole="button" accessibilityLabel="Cerrar" style={estilos.cerrar}>
          <Ionicons name="close" size={24} color={colores.tinta} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={estilos.contenido}>
        {hayAlgo ? (
          esFixture ? <ListaJornadas /> : <ListaPartidosManuales />
        ) : (
          <Text style={estilos.vacio}>Todavía no hay partidos jugados.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: '#050811' },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },
  cerrar: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: colores.linea,
    backgroundColor: colores.panel1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  contenido: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  vacio: {
    color: colores.apagado,
    paddingVertical: 30,
    textAlign: 'center',
    fontFamily: fuentes.texto,
  },
});
