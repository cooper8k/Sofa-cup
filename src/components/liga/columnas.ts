/**
 * Medidas y colores compartidos entre la cabecera y las filas de la tabla,
 * para que las columnas queden alineadas.
 */
import type { Colores } from '@/theme/tema';

export const ANCHOS = {
  pos: 52,
  equipo: 170,
  num: 58,
  dg: 58,
  pts: 64,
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
