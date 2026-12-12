/**
 * Tarjeta dorada con el trofeo y el nombre del campeón
 * (o "Por definir" mientras no se juegue la final).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { alfa, useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';
import { useTextos } from '@/idioma/idioma';

export function TarjetaCampeon({ nombre }: { nombre: string }) {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const tx = useTextos();
  return (
    <View style={estilos.tarjeta}>
      {/* Trofeo vectorial dorado (más brillante cuando ya hay campeón) */}
      <View style={[estilos.halo, !!nombre && estilos.haloActivo]}>
        <Ionicons
          name="trophy"
          size={64}
          color={nombre ? colores.oro : alfa(colores.oro, '66')}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      </View>
      {nombre ? (
        <>
          <Text style={estilos.nombre}>{nombre}</Text>
          <Text style={estilos.etiqueta}>{tx.copa.campeon}</Text>
        </>
      ) : (
        <Text style={estilos.etiqueta}>{tx.comun.porDefinir}</Text>
      )}
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  tarjeta: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colores.oro,
    backgroundColor: colores.panel1,
    ...forma.esquinas(14),
  },
  // Círculo suave detrás del trofeo (imita el resplandor del diseño)
  halo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: alfa(colores.oro, '10'),
  },
  haloActivo: { backgroundColor: alfa(colores.oro, '26') },
  nombre: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 30,
    lineHeight: 32,
    color: colores.oro,
    textTransform: fuentes.mayusculas,
    textAlign: 'center',
    paddingHorizontal: 6, // espacio para la cursiva simulada
  },
  etiqueta: {
    fontFamily: fuentes.condensada,
    fontSize: 14,
    letterSpacing: 1,
    color: colores.apagado,
    textTransform: fuentes.mayusculas,
  },
});
