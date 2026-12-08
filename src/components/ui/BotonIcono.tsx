/**
 * Botón cuadrado pequeño con un símbolo (× para deshacer, ▶ para jugar).
 * Al presionarlo, el símbolo toma `colorPresionado`.
 */
import { Pressable, StyleSheet, Text } from 'react-native';

import { colores } from '@/theme/tema';

type Props = {
  icono: string;
  etiqueta: string;
  onPress: () => void;
  colorPresionado: string;
};

export function BotonIcono({ icono, etiqueta, onPress, colorPresionado }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      style={estiloIcono}>
      {({ pressed }) => (
        <Text style={[estilos.texto, pressed && { color: colorPresionado }]}>{icono}</Text>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  caja: { width: 40, height: 36, alignItems: 'center', justifyContent: 'center' },
  texto: { color: colores.apagado, fontSize: 17 },
});

/** Mismo tamaño que el botón: sirve de hueco para mantener columnas alineadas. */
export const estiloIcono = estilos.caja;
