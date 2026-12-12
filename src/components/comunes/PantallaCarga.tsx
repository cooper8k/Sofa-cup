/**
 * Pantalla de carga que se ve al abrir la app.
 *
 *        S-CUP          ← logo grande (S lima, guion cian, CUP blanco)
 *      ─────────
 *      SOFA CUP         ← nombre completo, pequeño y espaciado
 *     [■■■■■■    ]      ← barra de carga
 *
 * De fondo: dos resplandores de color y balones de fútbol tenues.
 *
 * Secuencia de la animación:
 *  1. El logo aparece creciendo un poco y el subtítulo sube suavemente.
 *  2. La barra se llena.
 *  3. Toda la pantalla se desvanece y llama a `alTerminar`, que la desmonta.
 *
 * Se dibuja ENCIMA de la app (posición absoluta), así la app ya está lista
 * detrás cuando la pantalla desaparece. Si el usuario activó "Reducir
 * movimiento" en su teléfono, la animación es casi instantánea.
 */
import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { alfa, useColores, useEstilos, type Colores, type Fuentes } from '@/theme/tema';

import { FondoBalones } from './FondoBalones';
import { useTextos } from '@/idioma/idioma';

/** Duraciones en milisegundos (ajústalas aquí si quieres más o menos espera). */
const TIEMPOS = {
  entradaLogo: 600,
  barra: 1100,
  pausaFinal: 200,
  salida: 350,
};

type Props = {
  /** Se llama cuando terminó de desvanecerse. */
  alTerminar: () => void;
};

export function PantallaCarga({ alTerminar }: Props) {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const tx = useTextos();
  // Tamaño del logo según el ancho de pantalla: como máximo 88, y nunca más
  // del ~20 % del ancho, para que "S-CUP" quepa en una línea en cualquier celular.
  const { width } = useWindowDimensions();
  const tamanoLogo = Math.min(88, Math.round(width * 0.2));

  // Valores animados (0 → 1). Se crean una sola vez con useState
  // (el React Compiler no permite leer useRef().current al renderizar).
  const logo = useState(() => new Animated.Value(0))[0]; // entrada del logo
  const barra = useState(() => new Animated.Value(0))[0]; // progreso de la barra
  const salida = useState(() => new Animated.Value(1))[0]; // opacidad de toda la pantalla

  useEffect(() => {
    let cancelado = false;

    AccessibilityInfo.isReduceMotionEnabled().then((reducir) => {
      if (cancelado) return;
      // Con "Reducir movimiento" todo dura casi nada
      const t = (ms: number) => (reducir ? Math.min(ms, 80) : ms);

      Animated.sequence([
        Animated.timing(logo, {
          toValue: 1,
          duration: t(TIEMPOS.entradaLogo),
          easing: Easing.out(Easing.back(1.6)), // pequeño "rebote" al final
          useNativeDriver: true,
        }),
        Animated.timing(barra, {
          toValue: 1,
          duration: t(TIEMPOS.barra),
          easing: Easing.inOut(Easing.cubic),
          // El ancho no se puede animar en el hilo nativo
          useNativeDriver: false,
        }),
        Animated.delay(t(TIEMPOS.pausaFinal)),
        Animated.timing(salida, {
          toValue: 0,
          duration: t(TIEMPOS.salida),
          easing: Easing.in(Easing.quad),
          useNativeDriver: false, // comparte la animación con la barra
        }),
      ]).start(({ finished }) => {
        if (finished && !cancelado) alTerminar();
      });
    });

    return () => {
      cancelado = true;
    };
  }, [logo, barra, salida, alTerminar]);

  // Derivados de `logo` para la entrada
  const escalaLogo = logo.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const subirTexto = logo.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });
  const anchoBarra = barra.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, estilos.fondo, { opacity: salida }]}
      accessibilityRole="progressbar"
      accessibilityLabel={tx.carga}>
      {/* Resplandores de fondo (imitan los degradados radiales del HTML) */}
      <View style={[estilos.brillo, estilos.brilloAzul]} />
      <View style={[estilos.brillo, estilos.brilloLima]} />

      {/* Balones de fútbol tenues de fondo (decorativos, sobre los resplandores) */}
      <FondoBalones />

      <Animated.View style={{ alignItems: 'center', opacity: logo }}>
        {/* Logo S-CUP */}
        {/*
          Inclinamos el BLOQUE con skewX en vez de usar fontStyle: 'italic'.
          Saira Condensed no trae cursiva: Android la simula, pero mide el
          texto derecho y recorta lo que sobresale (la "P" salía cortada).
          Con skewX las letras se miden derechas y luego se inclina el dibujo
          completo, así que nada se corta.
        */}
        <Animated.View style={{ transform: [{ scale: escalaLogo }, { skewX: '-12deg' }] }}>
          <Text
            style={[
              estilos.logo,
              { fontSize: tamanoLogo, lineHeight: Math.round(tamanoLogo * 1.1) },
            ]}
            accessibilityElementsHidden>
            <Text style={{ color: colores.lima }}>S</Text>
            <Text style={{ color: colores.cian }}>-</Text>
            <Text style={{ color: colores.tinta }}>CUP</Text>
          </Text>
        </Animated.View>

        {/* Línea inclinada bajo el logo */}
        <View style={estilos.linea}>
          <View style={[estilos.tramo, { backgroundColor: colores.lima }]} />
          <View style={[estilos.tramo, { backgroundColor: colores.cian }]} />
        </View>

        {/* Nombre completo */}
        <Animated.Text style={[estilos.subtitulo, { transform: [{ translateY: subirTexto }] }]}>
          SOFA CUP
        </Animated.Text>
      </Animated.View>

      {/* Barra de carga */}
      <View style={estilos.pista}>
        <Animated.View style={[estilos.relleno, { width: anchoBarra }]} />
      </View>
    </Animated.View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes) => StyleSheet.create({
  fondo: {
    backgroundColor: colores.fondo,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    overflow: 'hidden',
  },
  brillo: { position: 'absolute', width: 420, height: 420, borderRadius: 210 },
  brilloAzul: { top: -140, right: -140, backgroundColor: alfa(colores.cian, '22') },
  brilloLima: { bottom: -180, left: -160, backgroundColor: alfa(colores.lima, '10') },
  logo: {
    fontFamily: fuentes.condensadaNegra,
    // Sin fontStyle 'italic': la inclinación la da el skewX del contenedor.
    // fontSize y lineHeight se calculan en el componente según la pantalla.
    letterSpacing: 1,
    // Brillo cian. El padding le deja espacio para que el resplandor no se
    // corte en un recuadro visible alrededor del texto.
    textShadowColor: alfa(colores.cian, '55'),
    textShadowRadius: 18,
    padding: 16,
  },
  linea: {
    flexDirection: 'row',
    width: 150,
    height: 4,
    // negativo: compensa el padding del logo para que la línea quede pegada a él
    marginTop: -12,
    transform: [{ skewX: '-20deg' }],
  },
  tramo: { flex: 1 },
  subtitulo: {
    marginTop: 12,
    fontFamily: fuentes.condensada,
    fontSize: 18,
    letterSpacing: 8,
    color: colores.apagado,
    // compensa el espaciado de la última letra para que quede centrado
    paddingLeft: 8,
  },
  pista: {
    position: 'absolute',
    bottom: '18%',
    width: 160,
    height: 4,
    backgroundColor: alfa(colores.contraste, '12'),
    overflow: 'hidden',
  },
  relleno: { height: '100%', backgroundColor: colores.lima },
});
