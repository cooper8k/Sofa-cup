/**
 * Funciones pequeñas y puras que usa el resto de la lógica.
 */
import type { Gol } from './tipos';

/** Límites de longitud de los textos (iguales a los `maxlength` del HTML). */
export const MAX_TITULO = 60;
export const MAX_NOMBRE = 40;
export const MAX_CLUB = 30;
export const TITULO_POR_DEFECTO = 'Tabla de posiciones';

/** Genera un id único; usa `crypto.randomUUID` si existe. */
export function nuevoId(): string {
  try {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
    // Algunos entornos lo exponen pero fallan; usamos el plan B.
  }
  return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** Convierte cualquier valor a un entero entre 0 y 9999 (estadísticas de la tabla). */
export function enteroSeguro(v: unknown): number {
  const x = Math.trunc(Number(v));
  return Number.isFinite(x) ? Math.max(0, Math.min(9999, x)) : 0;
}

/**
 * Lee un marcador escrito por el usuario (0 a 99).
 * Devuelve `NaN` si no es válido, para poder avisar "Revisa el marcador".
 */
export function leerMarcador(texto: string): number {
  const v = Math.trunc(Number(texto));
  return Number.isFinite(v) && v >= 0 ? Math.min(v, 99) : NaN;
}

/**
 * Igual que `leerMarcador`, pero un campo vacío queda como '' (sin jugar).
 * Se usa en la eliminatoria, donde vacío significa "todavía no hay resultado".
 */
export function gol(v: unknown): Gol {
  if (v === '' || v == null) return '';
  const x = Math.trunc(Number(v));
  return Number.isFinite(x) && x >= 0 ? Math.min(x, 99) : '';
}

/** Formatea la diferencia de gol con signo: +3, 0, -2. */
export const formatoDG = (v: number) => (v > 0 ? '+' + v : String(v));

/** Mezcla un arreglo (Fisher-Yates) sin modificar el original. */
export function mezclar<T>(lista: readonly T[]): T[] {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
