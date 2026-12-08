/**
 * Tarjeta dorada con el trofeo y el nombre del campeón
 * (o "Por definir" mientras no se juegue la final).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { colores, fuentes } from '@/theme/tema';

export function TarjetaCampeon({ nombre }: { nombre: string }) {
  return (
    <View style={estilos.tarjeta}>
      {/* Trofeo vectorial dorado (más brillante cuando ya hay campeón) */}
      <View style={[estilos.halo, !!nombre && estilos.haloActivo]}>
        <Ionicons
          name="trophy"
          size={64}
          color={nombre ? colores.oro : '#ffc83d66'}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      </View>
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
  // Círculo suave detrás del trofeo (imita el resplandor del diseño)
  halo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffc83d10',
  },
  haloActivo: { backgroundColor: '#ffc83d26' },
  nombre: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 30,
    lineHeight: 32,
    color: colores.oro,
    textTransform: 'uppercase',
    textAlign: 'center',
    paddingHorizontal: 6, // espacio para la cursiva simulada
  },
  etiqueta: {
    fontFamily: fuentes.condensada,
    fontSize: 14,
    letterSpacing: 1,
    color: colores.apagado,
    textTransform: 'uppercase',
  },
});
