/**
 * Pantalla modal "Respaldo" (se abre desde el menú flotante).
 *
 * Reúne las opciones del torneo abierto: exportar un respaldo, importar
 * uno (como torneo nuevo) y vaciar el torneo. La lógica está en
 * `@/components/comunes/Herramientas`.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FondoBalones, INTENSIDAD_FONDO } from '@/components/comunes/FondoBalones';
import { Herramientas } from '@/components/comunes/Herramientas';
import { TituloSeccion } from '@/components/ui/Tarjeta';
import { useTorneo } from '@/torneo/TorneoContext';
import { useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';
import { useTextos } from '@/idioma/idioma';

export default function RespaldoScreen() {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const { torneo } = useTorneo();
  const tx = useTextos();
  const cerrar = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={estilos.raiz}>
      <FondoBalones intensidad={INTENSIDAD_FONDO} />
      {/* Encabezado con botón de cerrar */}
      <View style={estilos.encabezado}>
        <View style={{ flex: 1 }}>
          <TituloSeccion texto={tx.respaldo.titulo} />
        </View>
        <Pressable onPress={cerrar} accessibilityRole="button" accessibilityLabel={tx.comun.cerrar} style={estilos.cerrar}>
          <Ionicons name="close" size={24} color={colores.tinta} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <Text style={estilos.abierto} numberOfLines={1}>
          {tx.respaldo.abierto}
          <Text style={{ color: colores.lima }}>{torneo.titulo}</Text>
        </Text>
        <Herramientas />
      </ScrollView>
    </SafeAreaView>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondoProfundo },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  cerrar: {
    width: 48,
    height: 48,
    borderRadius: forma.suave(10),
    borderWidth: 1,
    borderColor: colores.linea,
    backgroundColor: colores.panel1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  contenido: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  abierto: {
    fontFamily: fuentes.condensada,
    fontSize: 16,
    letterSpacing: 0.5,
    color: colores.apagado,
    textTransform: fuentes.mayusculas,
    marginBottom: 14,
  },
});
