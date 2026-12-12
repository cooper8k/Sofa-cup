/**
 * Guardado de la biblioteca de torneos en el dispositivo.
 *
 * Usamos el `localStorage` de siempre:
 *  - En web es el del navegador.
 *  - En iOS/Android lo provee `expo-sqlite/localStorage/install`
 *    (se activa en `activar-almacenamiento.ts`, importado en `src/app/_layout.tsx`).
 *
 * Versiones del formato guardado:
 *  - v1 (`tablaPosiciones:v1`): un único torneo. Es la clave que usaba el HTML
 *    original y la primera versión de la app.
 *  - v2 (`sofaCup:biblioteca:v2`): varios torneos. Si no existe pero hay un
 *    torneo v1, se migra solo a la biblioteca (y el v1 se deja como estaba,
 *    por si acaso).
 */
import { bibliotecaNueva, esRespaldo, limpiarBiblioteca, limpiarTorneo } from './limpiar';
import type { Biblioteca } from './tipos';
import { textos } from '@/idioma/actual';

const CLAVE_V1 = 'tablaPosiciones:v1';
const CLAVE_V2 = 'sofaCup:biblioteca:v2';

/**
 * Lee la biblioteca guardada (o una nueva con un torneo vacío).
 * `primeraVez` es true si el dispositivo no tenía nada guardado: la app
 * pide entonces el nombre del primer torneo (ver `Bienvenida`).
 */
export function cargarBiblioteca(): { biblioteca: Biblioteca; error?: string; primeraVez?: boolean } {
  try {
    const almacen = globalThis.localStorage;

    // Formato actual
    const v2 = almacen?.getItem(CLAVE_V2);
    if (v2) {
      const b = limpiarBiblioteca(JSON.parse(v2));
      if (b) return { biblioteca: b };
    }

    // Migración desde el formato de un solo torneo
    const v1 = almacen?.getItem(CLAVE_V1);
    if (v1) {
      const d = JSON.parse(v1);
      if (esRespaldo(d)) return { biblioteca: bibliotecaNueva(limpiarTorneo(d)) };
    }
  } catch {
    return {
      biblioteca: bibliotecaNueva(),
      error: textos().avisos.noLeyo,
    };
  }
  // Nada guardado todavía (o lo guardado no servía): la app recién se instala
  return { biblioteca: bibliotecaNueva(), primeraVez: true };
}

/** Guarda la biblioteca. Devuelve false si falló (almacenamiento lleno o bloqueado). */
export function guardarBiblioteca(b: Biblioteca): boolean {
  try {
    globalThis.localStorage?.setItem(CLAVE_V2, JSON.stringify(b));
    return true;
  } catch {
    return false;
  }
}
