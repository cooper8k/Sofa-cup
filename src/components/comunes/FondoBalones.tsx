/**
 * Balones de fútbol tenues de fondo (decoración).
 *
 * Se usa en la pantalla de carga y detrás de las pantallas de la app.
 * Va en posición absoluta llenando su contenedor y no recibe toques, así
 * que se pone como PRIMER hijo de la pantalla (queda detrás del contenido).
 *
 * `intensidad` multiplica la opacidad de todos los balones: 1 en la
 * pantalla de carga; menos en pantallas con texto para no estorbar la lectura.
 */
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { useColores, useEstilos, type Colores, type Fuentes } from '@/theme/tema';

/**
 * Diseños de balón disponibles (todos vienen en @expo/vector-icons, sin
 * instalar nada). Sus fuentes se precargan en `src/app/_layout.tsx`.
 */
const DISENOS = {
  /** Ionicons: balón relleno, moderno */
  relleno: (p: PropsIcono) => <Ionicons name="football" {...p} />,
  /** Ionicons: solo el contorno */
  contorno: (p: PropsIcono) => <Ionicons name="football-outline" {...p} />,
  /** Material Community: el clásico de pentágonos */
  clasico: (p: PropsIcono) => <MaterialCommunityIcons name="soccer" {...p} />,
  /** Material: líneas curvas, estilo deportivo */
  curvas: (p: PropsIcono) => <MaterialIcons name="sports-soccer" {...p} />,
  /** FontAwesome: balón retro de contorno */
  retro: (p: PropsIcono) => <FontAwesome name="futbol-o" {...p} />,
};

type PropsIcono = { size: number; color: string; style: StyleProp<TextStyle> };

/** Fuentes de todos los diseños, para precargarlas junto con las de la app. */
export const FUENTES_BALONES = {
  ...Ionicons.font,
  ...MaterialCommunityIcons.font,
  ...MaterialIcons.font,
  ...FontAwesome.font,
};

/**
 * Diseño, tamaño, posición, giro, opacidad y color de cada balón. Grandes
 * en las esquinas (donde están los resplandores: azul arriba a la derecha,
 * lima abajo a la izquierda) y algunos chicos sueltos.
 */
const BALONES: {
  diseno: keyof typeof DISENOS;
  tam: number;
  pos: ViewStyle;
  giro: string;
  opacidad: number;
  color: 'cian' | 'tinta' | 'lima'; // color del tema actual
}[] = [
  // Arriba a la derecha (resplandor azul)
  { diseno: 'clasico', tam: 230, pos: { top: -55, right: -65 }, giro: '-15deg', opacidad: 0.08, color: 'cian' },
  { diseno: 'contorno', tam: 70, pos: { top: '22%', right: '12%' }, giro: '20deg', opacidad: 0.08, color: 'tinta' },
  // Abajo a la izquierda (resplandor lima)
  { diseno: 'relleno', tam: 260, pos: { bottom: -70, left: -80 }, giro: '25deg', opacidad: 0.07, color: 'lima' },
  { diseno: 'retro', tam: 86, pos: { bottom: '26%', left: '8%' }, giro: '-30deg', opacidad: 0.07, color: 'tinta' },
  // Sueltos
  { diseno: 'curvas', tam: 48, pos: { top: '12%', left: '14%' }, giro: '10deg', opacidad: 0.07, color: 'lima' },
  { diseno: 'retro', tam: 40, pos: { top: '46%', right: '6%' }, giro: '-12deg', opacidad: 0.06, color: 'cian' },
  { diseno: 'curvas', tam: 120, pos: { bottom: '8%', right: '-6%' }, giro: '35deg', opacidad: 0.05, color: 'tinta' },
];

/** Intensidad para las pantallas de la app (más tenue que la pantalla de carga). */
export const INTENSIDAD_FONDO = 0.7;

export function FondoBalones({ intensidad = 1 }: { intensidad?: number }) {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  return (
    <View
      style={[StyleSheet.absoluteFill, estilos.capa]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {BALONES.map((b, i) => {
        const Balon = DISENOS[b.diseno];
        return (
          <Balon
            key={i}
            size={b.tam}
            color={colores[b.color]}
            style={[
              estilos.balon,
              b.pos,
              { opacity: b.opacidad * intensidad, transform: [{ rotate: b.giro }] },
            ]}
          />
        );
      })}
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes) => StyleSheet.create({
  capa: { overflow: 'hidden' },
  balon: { position: 'absolute' },
});
