/**
 * Botón de la app con cuatro estilos:
 *  - primario:   lima, para la acción principal de cada sección
 *  - fantasma:   discreto, para herramientas (exportar, cancelar...)
 *  - peligro:    fantasma en magenta, para acciones destructivas
 *  - contorno:   borde cian, para "Ver resultados"
 */
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { alfa, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

type Variante = 'primario' | 'fantasma' | 'peligro' | 'contorno';

type Props = {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  deshabilitado?: boolean;
  estilo?: StyleProp<ViewStyle>;
  etiquetaAccesible?: string;
};

export function Boton({
  titulo,
  onPress,
  variante = 'primario',
  deshabilitado,
  estilo,
  etiquetaAccesible,
}: Props) {
  const estilos = useEstilos(crearEstilos);
  const textos = useEstilos(crearTextos);
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={etiquetaAccesible ?? titulo}
      accessibilityState={{ disabled: !!deshabilitado }}
      style={({ pressed }) => [
        estilos.base,
        estilos[variante],
        pressed && estilos.presionado,
        deshabilitado && estilos.deshabilitado,
        estilo,
      ]}>
      <Text style={[estilos.texto, textos[variante]]}>{titulo}</Text>
    </Pressable>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  base: {
    minHeight: 46,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
    // Esquinas "cortadas" del diseño original: aproximadas con un radio asimétrico
    ...forma.esquinas(10),
  },
  primario: { backgroundColor: colores.lima, ...forma.brillo(colores.lima) },
  fantasma: { backgroundColor: colores.panel1, borderColor: colores.linea },
  peligro: { backgroundColor: colores.panel1, borderColor: colores.linea },
  contorno: { backgroundColor: alfa(colores.cian, '12'), borderColor: colores.cian },
  presionado: { opacity: 0.75, transform: [{ translateY: 1 }] },
  deshabilitado: { opacity: 0.4 },
  texto: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 17,
    textTransform: fuentes.mayusculas,
    letterSpacing: 0.5,
  },
});

const crearTextos = (colores: Colores, fuentes: Fuentes) => StyleSheet.create({
  primario: { color: colores.textoSobreAcento },
  fantasma: { color: colores.tinta, fontFamily: fuentes.condensadaSemi, fontStyle: 'normal', fontSize: 15 },
  peligro: { color: colores.magenta, fontFamily: fuentes.condensadaSemi, fontStyle: 'normal', fontSize: 15 },
  contorno: { color: colores.cian },
});
