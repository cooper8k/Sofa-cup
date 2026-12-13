/**
 * Medidas y colores compartidos entre la cabecera y las filas de la tabla,
 * para que las columnas queden alineadas.
 */
import type { Colores } from '@/theme/tema';

export const ANCHOS = {
  pos: 32,
  /** Ancho MÍNIMO: la columna del equipo se estira para llenar el espacio libre. */
  equipo: 100,
  num: 29,
  dg: 36,
  pts: 42,
  /** Últimos 5 resultados (cuadritos G/E/P). */
  forma: 84,
} as const;

/**
 * Color de la "zona" según la posición:
 *  1° = oro (líder), 2° a 4° = cian, último (si hay más de 4) = magenta.
 */
export function colorPosicion(posicion: number, total: number, colores: Colores): string | undefined {
  if (posicion === 1) return colores.oro;
  if (posicion <= 4) return colores.cian;
  if (posicion === total) return colores.magenta;
  return undefined;
}
