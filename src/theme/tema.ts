/**
 * Tema visual de Sofa Cup.
 *
 * Estilo "menú de videojuego de fútbol": fondo azul noche, acentos lima
 * eléctrico, cian y magenta. Tipografías Saira Condensed (títulos y números)
 * y Saira (texto normal).
 *
 * Todo color o fuente de la app sale de aquí: si quieres cambiar el look,
 * empieza por este archivo.
 */

/** Paleta de colores (equivale a las variables CSS del HTML original). */
export const colores = {
  fondo: '#070b16', // fondo general de la app
  panel1: '#0e1528', // panel oscuro
  panel2: '#131d36', // panel un poco más claro
  linea: '#22304f', // bordes y separadores
  tinta: '#eef3ff', // texto principal
  apagado: '#8796b8', // texto secundario
  lima: '#c6ff3d', // acento principal (botones, ganadores, puntos)
  cian: '#21e6ff', // acento secundario (foco, puestos 2-4)
  magenta: '#ff2e88', // peligro / último lugar / DG negativa
  oro: '#ffc83d', // líder y campeón
  textoSobreAcento: '#07101f', // texto encima de botones lima/cian
  blanco: '#ffffff',
} as const;

/**
 * Nombres de las fuentes cargadas en `src/app/_layout.tsx` con `useFonts`.
 * Saira Condensed no trae variante itálica: usamos `fontStyle: 'italic'`
 * y el sistema la inclina.
 */
export const fuentes = {
  texto: 'Saira_400Regular',
  textoSemi: 'Saira_600SemiBold',
  condensadaSemi: 'SairaCondensed_600SemiBold',
  condensada: 'SairaCondensed_700Bold',
  condensadaNegra: 'SairaCondensed_800ExtraBold',
} as const;

/** Espaciados reutilizables. */
export const espacio = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 22,
} as const;
