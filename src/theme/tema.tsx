/**
 * Tema visual de Sofa Cup: tres estilos que se eligen en el menú flotante.
 *
 *  - Clásico: "menú de videojuego de fútbol". Azul noche con acentos lima
 *    eléctrico, cian y magenta; Saira Condensed en cursiva y mayúsculas.
 *    Esquinas "cortadas" (solo arriba-izquierda y abajo-derecha).
 *  - Noche: "letrero de neón" (de tabla-posiciones3.html). Casi negro
 *    violáceo, rosado fluorescente que manda y aqua de contraste; Outfit.
 *  - Día: el mismo neón en claro: fondo lila muy suave y colores más
 *    profundos para leer bien.
 *  Día y Noche redondean las cuatro esquinas de todo (paneles 12, botones 10,
 *  piezas chicas 8) y ponen un brillo de color bajo el botón principal.
 *
 * Uso en componentes:
 *   const colores = useColores();               // colores del tema actual
 *   const estilos = useEstilos(crearEstilos);   // StyleSheet según el tema
 *   const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
 *     panel: { ...forma.esquinas(16) },        // panel o botón
 *     chip: { borderRadius: forma.suave(8) },  // recto en Clásico, redondeado en Día/Noche
 *   });
 *
 * El estilo elegido se guarda en el dispositivo (`localStorage`).
 */
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';
import type { ViewStyle } from 'react-native';

/** Paleta de un tema. Todo color de la app sale de aquí. */
export type Colores = {
  fondo: string; // fondo general de la app
  fondoProfundo: string; // fondo de las pantallas modales
  panel1: string; // panel oscuro
  panel2: string; // panel un poco más claro
  panelResaltado: string; // panel destacado (marcador, próximo partido)
  linea: string; // bordes y separadores
  tinta: string; // texto principal
  apagado: string; // texto secundario
  lima: string; // acento principal (botones, ganadores, puntos)
  cian: string; // acento secundario (foco, puestos 2-4)
  magenta: string; // peligro / último lugar / DG negativa
  oro: string; // líder y campeón
  textoSobreAcento: string; // texto encima de botones lima/cian
  blanco: string;
  golFondo: string; // casilla grande para escribir goles
  golTexto: string;
  contraste: string; // base de los velos sutiles (blanco en temas oscuros, oscuro en el claro)
  velo: string; // fondo semitransparente detrás de menús y diálogos
};

/**
 * Tipografía de un tema. Los nombres son de las fuentes cargadas en
 * `src/app/_layout.tsx` con `useFonts`. Saira Condensed no trae itálica:
 * con `fontStyle: 'italic'` el sistema la inclina.
 */
export type Fuentes = {
  texto: string; // texto normal
  textoSemi: string;
  condensadaSemi: string; // títulos y números
  condensada: string;
  condensadaNegra: string;
  cursiva: 'italic' | 'normal'; // títulos inclinados (solo Clásico)
  mayusculas: 'uppercase' | 'none'; // títulos en mayúsculas (solo Clásico)
  inclinado: boolean; // etiquetas y barras inclinadas (solo Clásico)
};

const FUENTES_DEPORTIVAS: Fuentes = {
  texto: 'Saira_400Regular',
  textoSemi: 'Saira_600SemiBold',
  condensadaSemi: 'SairaCondensed_600SemiBold',
  condensada: 'SairaCondensed_700Bold',
  condensadaNegra: 'SairaCondensed_800ExtraBold',
  cursiva: 'italic',
  mayusculas: 'uppercase',
  inclinado: true,
};

const FUENTES_NEON: Fuentes = {
  texto: 'Outfit_400Regular',
  textoSemi: 'Outfit_600SemiBold',
  condensadaSemi: 'Outfit_600SemiBold',
  condensada: 'Outfit_700Bold',
  condensadaNegra: 'Outfit_800ExtraBold',
  cursiva: 'normal',
  mayusculas: 'none',
  inclinado: false,
};

/**
 * Forma de los bordes de un tema.
 *  - `esquinas(r)`: paneles y botones. Clásico corta dos esquinas
 *    (arriba-izquierda y abajo-derecha) con radio `r`; Día/Noche redondea
 *    las cuatro con un radio moderado según el tamaño de la pieza.
 *  - `suave(r)`: piezas que en Clásico son rectas (chips, campos, íconos,
 *    diálogos): 0 en Clásico, `r` en Día/Noche.
 *  - `brillo(color)`: sombra de color bajo el botón principal (Día/Noche).
 */
export type Forma = {
  redondeada: boolean;
  esquinas: (r: number) => ViewStyle;
  suave: (r: number) => number;
  brillo: (color: string) => ViewStyle;
};

const FORMA_CORTADA: Forma = {
  redondeada: false,
  esquinas: (r) => ({ borderTopLeftRadius: r, borderBottomRightRadius: r }),
  suave: () => 0,
  brillo: () => ({}),
};

/** Radio de Día/Noche según el de Clásico: paneles 12, botones 10, piezas chicas 8. */
const radioRedondo = (r: number) => (r >= 14 ? 12 : r >= 10 ? 10 : 8);

const FORMA_REDONDA: Forma = {
  redondeada: true,
  esquinas: (r) => ({ borderRadius: radioRedondo(r) }),
  suave: (r) => r,
  brillo: (color) => ({
    shadowColor: color,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  }),
};

export type NombreTema = 'clasico' | 'dia' | 'noche';

export type Tema = { nombre: string; oscuro: boolean; colores: Colores; fuentes: Fuentes; forma: Forma };

export const TEMAS: Record<NombreTema, Tema> = {
  clasico: {
    nombre: 'Clásico',
    oscuro: true,
    fuentes: FUENTES_DEPORTIVAS,
    forma: FORMA_CORTADA,
    colores: {
      fondo: '#070b16',
      fondoProfundo: '#050811',
      panel1: '#0e1528',
      panel2: '#131d36',
      panelResaltado: '#0b1430',
      linea: '#22304f',
      tinta: '#eef3ff',
      apagado: '#8796b8',
      lima: '#c6ff3d',
      cian: '#21e6ff',
      magenta: '#ff2e88',
      oro: '#ffc83d',
      textoSobreAcento: '#07101f',
      blanco: '#ffffff',
      golFondo: '#ffffff',
      golTexto: '#07101f',
      contraste: '#ffffff',
      velo: '#03060dcc',
    },
  },
  dia: {
    nombre: 'Día',
    oscuro: false,
    fuentes: FUENTES_NEON,
    forma: FORMA_REDONDA,
    colores: {
      fondo: '#f6f3f9',
      fondoProfundo: '#f1ecf6',
      panel1: '#ffffff',
      panel2: '#ffffff',
      panelResaltado: '#fbeaf4', // rosado muy suave (marcador, próximo partido)
      linea: '#e5dced',
      tinta: '#1a1422',
      apagado: '#6b6479',
      lima: '#e0067c', // rosado profundo (acento principal)
      cian: '#00897f', // aqua profundo (acento secundario)
      magenta: '#d92d2d', // peligro: rojo
      oro: '#b88400',
      textoSobreAcento: '#ffffff',
      blanco: '#ffffff',
      golFondo: '#ffffff',
      golTexto: '#14101a',
      contraste: '#1a1422',
      velo: '#1a142280',
    },
  },
  noche: {
    nombre: 'Noche',
    oscuro: true,
    fuentes: FUENTES_NEON,
    forma: FORMA_REDONDA,
    colores: {
      fondo: '#0d0b12',
      fondoProfundo: '#0a0810',
      panel1: '#15121c',
      panel2: '#1c1825',
      panelResaltado: '#231727', // rosado oscuro (marcador, próximo partido)
      linea: '#2a2536',
      tinta: '#f7f3fb',
      apagado: '#9b94aa',
      lima: '#ff2e97', // rosado neón (acento principal)
      cian: '#2ee8d9', // aqua (acento secundario)
      magenta: '#ff5a5a', // peligro: rojo
      oro: '#ffd23f',
      textoSobreAcento: '#ffffff',
      blanco: '#ffffff',
      golFondo: '#ffffff',
      golTexto: '#14101a',
      contraste: '#ffffff',
      velo: '#0d0b12e6',
    },
  },
};

export const ORDEN_TEMAS: NombreTema[] = ['clasico', 'dia', 'noche'];

/** Agrega transparencia a un color `#rrggbb`: alfa(colores.lima, '1f'). */
export function alfa(color: string, aa: string): string {
  return color.length === 7 ? `${color}${aa}` : color;
}

/** Espaciados reutilizables. */
export const espacio = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 22,
} as const;

// ---------- Tema activo ----------

const CLAVE_TEMA = 'sofaCup:tema';

function temaGuardado(): NombreTema {
  try {
    const t = globalThis.localStorage?.getItem(CLAVE_TEMA);
    return t === 'dia' || t === 'noche' || t === 'clasico' ? t : 'clasico';
  } catch {
    return 'clasico';
  }
}

type ValorTema = {
  tema: NombreTema;
  oscuro: boolean;
  colores: Colores;
  fuentes: Fuentes;
  forma: Forma;
  cambiarTema: (tema: NombreTema) => void;
};

const TemaContext = createContext<ValorTema | null>(null);

/** Envuelve la app (ver `src/app/_layout.tsx`). */
export function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<NombreTema>(temaGuardado);

  const cambiarTema = useCallback((nuevo: NombreTema) => {
    setTema(nuevo);
    try {
      globalThis.localStorage?.setItem(CLAVE_TEMA, nuevo);
    } catch {
      // Si no se puede guardar, el cambio vale igual hasta cerrar la app
    }
  }, []);

  const valor = useMemo(
    () => ({ tema, ...TEMAS[tema], cambiarTema }),
    [tema, cambiarTema],
  );
  return <TemaContext value={valor}>{children}</TemaContext>;
}

/** Tema actual y función para cambiarlo. */
export function useTema(): ValorTema {
  const valor = use(TemaContext);
  if (!valor) throw new Error('useTema debe usarse dentro de <TemaProvider>');
  return valor;
}

/** Colores del tema actual. */
export function useColores(): Colores {
  return useTema().colores;
}

/** Tipografía del tema actual. */
export function useFuentes(): Fuentes {
  return useTema().fuentes;
}

/** Forma de los bordes del tema actual. */
export function useForma(): Forma {
  return useTema().forma;
}

// Estilos ya creados por tema: cada fábrica se ejecuta una sola vez por paleta
const cacheEstilos = new WeakMap<object, Map<NombreTema, unknown>>();

/** Estilos de una fábrica `(colores, fuentes, forma) => StyleSheet.create(...)` para el tema actual. */
export function useEstilos<T>(fabrica: (colores: Colores, fuentes: Fuentes, forma: Forma) => T): T {
  const { tema, colores, fuentes, forma } = useTema();
  let porTema = cacheEstilos.get(fabrica);
  if (!porTema) {
    porTema = new Map();
    cacheEstilos.set(fabrica, porTema);
  }
  let estilos = porTema.get(tema) as T | undefined;
  if (!estilos) {
    estilos = fabrica(colores, fuentes, forma);
    porTema.set(tema, estilos);
  }
  return estilos;
}
