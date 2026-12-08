/**
 * Guardado del torneo en el dispositivo.
 *
 * Usamos el `localStorage` de siempre:
 *  - En web es el del navegador.
 *  - En iOS/Android lo provee `expo-sqlite/localStorage/install`
 *    (se activa en `activar-almacenamiento.ts`, importado en `src/app/_layout.tsx`).
 *
 * La clave es la misma que usaba el HTML original, así que los datos son
 * compatibles con él.
 */
import { esRespaldo, limpiarTorneo, torneoVacio } from './limpiar';
import type { Torneo } from './tipos';

const CLAVE = 'tablaPosiciones:v1';

/** Lee el torneo guardado (o uno vacío si no hay nada o está dañado). */
export function cargarTorneo(): { torneo: Torneo; error?: string } {
  try {
    const raw = globalThis.localStorage?.getItem(CLAVE);
    if (raw) {
      const d = JSON.parse(raw);
      if (esRespaldo(d)) return { torneo: limpiarTorneo(d) };
    }
  } catch {
    return { torneo: torneoVacio(), error: 'No se pudo leer lo guardado en este dispositivo.' };
  }
  return { torneo: torneoVacio() };
}

/** Guarda el torneo. Devuelve false si falló (almacenamiento lleno o bloqueado). */
export function guardarTorneo(t: Torneo): boolean {
  try {
    globalThis.localStorage?.setItem(CLAVE, JSON.stringify(t));
    return true;
  } catch {
    return false;
  }
}
