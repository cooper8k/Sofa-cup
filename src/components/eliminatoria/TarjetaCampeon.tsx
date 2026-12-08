/**
 * Tarjeta dorada con el trofeo y el nombre del campeón
 * (o "Por definir" mientras no se juegue la final).
 */
import { StyleSheet, Text, View } from 'react-native';

import { colores, fuentes } from '@/theme/tema';

export function TarjetaCampeon({ nombre }: { nombre: string }) {
  return (
    <View style={estilos.tarjeta}>
      {/* Emoji en vez del SVG del HTML: evita sumar react-native-svg solo por esto */}
      <Text style={estilos.trofeo} accessibilityElementsHidden importantForAccessibility="no">
        🏆
      </Text>
      {nombre ? (
        <>
          <Text style={estilos.nombre}>{nombre}</Text>
          <Text style={estilos.etiqueta}>Campeón</Text>
        </>
      ) : (
        <Text style={estilos.etiqueta}>Por definir</Text>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colores.oro,
    backgroundColor: colores.panel1,
    borderTopLeftRadius: 14,
    borderBottomRightRadius: 14,
  },
  trofeo: {
    fontSize: 64,
    textShadowColor: '#ffc83d88',
    textShadowRadius: 16,
  },
  nombre: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 30,
    lineHeight: 32,
    color: colores.oro,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  etiqueta: {
    fontFamily: fuentes.condensada,
    fontSize: 14,
    letterSpacing: 1,
    color: colores.apagado,
    textTransform: 'uppercase',
  },
});
