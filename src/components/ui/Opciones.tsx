/**
 * Control segmentado: una fila de botones donde solo uno está activo.
 * Se usa para elecciones cortas (ida / ida y vuelta, tabla / sorteo).
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

type Props<T extends string> = {
  opciones: { valor: T; etiqueta: string }[];
  valor: T;
  alCambiar: (v: T) => void;
};

export function Opciones<T extends string>({ opciones, valor, alCambiar }: Props<T>) {
  const estilos = useEstilos(crearEstilos);
  return (
    <View style={estilos.fila} accessibilityRole="radiogroup">
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <Pressable
            key={o.valor}
            onPress={() => alCambiar(o.valor)}
            accessibilityRole="radio"
            accessibilityState={{ selected: activo }}
            style={[estilos.opcion, activo && estilos.activa]}>
            <Text style={[estilos.texto, activo && estilos.textoActivo]}>{o.etiqueta}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Etiqueta pequeña en mayúsculas sobre un control. */
export function Rotulo({ texto }: { texto: string }) {
  const estilos = useEstilos(crearEstilos);
  return <Text style={estilos.rotulo}>{texto}</Text>;
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  opcion: {
    flexGrow: 1,
    borderRadius: forma.suave(10),
    minHeight: 44,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colores.linea,
    backgroundColor: colores.fondo,
  },
  // Claro/Oscuro: la opción elegida va en el acento principal, como las pestañas del diseño neón
  activa: forma.redondeada
    ? { backgroundColor: colores.lima, borderColor: colores.lima, ...forma.brillo(colores.lima) }
    : { backgroundColor: colores.cian, borderColor: colores.cian },
  texto: { fontFamily: fuentes.condensada, fontSize: 15, color: colores.apagado, textTransform: fuentes.mayusculas },
  textoActivo: { color: colores.textoSobreAcento },
  rotulo: {
    fontFamily: fuentes.condensada,
    fontSize: 14,
    letterSpacing: 1,
    color: colores.apagado,
    textTransform: fuentes.mayusculas,
    marginBottom: 6,
  },
});
