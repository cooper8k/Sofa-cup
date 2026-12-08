/**
 * Control segmentado: una fila de botones donde solo uno está activo.
 * Se usa para elecciones cortas (ida / ida y vuelta, tabla / sorteo).
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colores, fuentes } from '@/theme/tema';

type Props<T extends string> = {
  opciones: { valor: T; etiqueta: string }[];
  valor: T;
  alCambiar: (v: T) => void;
};

export function Opciones<T extends string>({ opciones, valor, alCambiar }: Props<T>) {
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
  return <Text style={estilos.rotulo}>{texto}</Text>;
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  opcion: {
    flexGrow: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colores.linea,
    backgroundColor: colores.fondo,
  },
  activa: { backgroundColor: colores.cian, borderColor: colores.cian },
  texto: { fontFamily: fuentes.condensada, fontSize: 15, color: colores.apagado, textTransform: 'uppercase' },
  textoActivo: { color: colores.textoSobreAcento },
  rotulo: {
    fontFamily: fuentes.condensada,
    fontSize: 14,
    letterSpacing: 1,
    color: colores.apagado,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
});
