/**
 * Botón cuadrado pequeño con un ícono vectorial (Ionicons): "close" para
 * deshacer, "play" para jugar, etc. Al presionarlo, el ícono toma
 * `colorPresionado`.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useColores } from '@/theme/tema';

/** Nombres válidos de Ionicons (ver https://icons.expo.fyi). */
export type NombreIcono = ComponentProps<typeof Ionicons>['name'];

type Props = {
  icono: NombreIcono;
  etiqueta: string;
  onPress: () => void;
  colorPresionado: string;
  tamano?: number;
};

export function BotonIcono({ icono, etiqueta, onPress, colorPresionado, tamano = 18 }: Props) {
  const colores = useColores();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      style={estiloIcono}>
      {({ pressed }) => (
        <Ionicons name={icono} size={tamano} color={pressed ? colorPresionado : colores.apagado} />
      )}
    </Pressable>
  );
}

// Sin colores: igual en todos los temas
const estilos = StyleSheet.create({
  caja: { width: 40, height: 36, alignItems: 'center', justifyContent: 'center' },
});

/** Mismo tamaño que el botón: sirve de hueco para mantener columnas alineadas. */
export const estiloIcono = estilos.caja;
