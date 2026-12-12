/**
 * Modo "el que gana sigue" (rey de la cancha).
 *
 * Hay una cola de jugadores: el primero está en cancha, el segundo entra a
 * desafiarlo. Tras cada partido:
 *  - Gana el que está en cancha: se queda y suma una victoria seguida.
 *  - Gana el que entró: se queda en cancha (racha 1) y el otro va al final.
 *  - Empate: se definen por penales en el mismo partido. El que los gana
 *    es el ganador en todo: se queda en cancha, suma a la racha y se lleva
 *    los 3 puntos en la tabla (ver `resultadoLocal` en tabla.ts).
 *
 * Las funciones que reciben `t: Torneo` y no devuelven nada lo MODIFICAN
 * (el contexto siempre les pasa una copia).
 */
import { buscarEquipo, nombreDe, resultadoLocal } from './tabla';
import type { Partido, ReyDeCancha, Torneo } from './tipos';

/** Marca de `Partido.fx` para los partidos jugados en este modo. */
export const FX_REY = 'rey';

export function crearRey(ids: string[]): ReyDeCancha {
  return { cola: ids, racha: 0, record: null, pasos: [] };
}

/**
 * ¿Ganó el local (el que está en cancha)? Por goles o, si empataron, por
 * penales. null si no hay ganador (empate sin penales válidos).
 */
export function ganaLocal(m: Pick<Partido, 'gl' | 'gv' | 'penL' | 'penV'>): boolean | null {
  const r = resultadoLocal(m);
  return r === 0 ? null : r > 0;
}

/**
 * Cola vigente: sin los jugadores eliminados y con los agregados después
 * al final (así nadie queda fuera).
 */
export function colaActual(t: Torneo): string[] {
  if (!t.rey) return [];
  const cola = t.rey.cola.filter((id) => buscarEquipo(t, id));
  for (const e of t.equipos) if (!cola.includes(e.id)) cola.push(e.id);
  return cola;
}

/** Aplica el resultado de un partido ya sumado a la tabla (`m`) a la cola. */
export function avanzarRey(t: Torneo, m: Partido): void {
  const R = t.rey;
  if (!R) return;
  const cola = colaActual(t);
  const [enCancha, retador, ...espera] = cola;
  R.pasos.push({ pid: m.id, cola, racha: R.racha, record: R.record });

  // En la cola, el local siempre es el que está en cancha
  if (ganaLocal(m)) {
    R.cola = [enCancha, ...espera, retador];
    R.racha += 1;
  } else {
    R.cola = [retador, ...espera, enCancha];
    R.racha = 1;
  }

  const rey = R.cola[0];
  if (!R.record || R.racha > R.record.n) {
    R.record = { id: rey, nombre: nombreDe(t, rey), n: R.racha };
  }
}

/** Vuelve la cola al estado anterior al partido `pid` (solo si es el último). */
export function retrocederRey(t: Torneo, pid: string): void {
  const R = t.rey;
  const ultimo = R?.pasos.at(-1);
  if (!R || !ultimo || ultimo.pid !== pid) return;
  R.pasos.pop();
  R.cola = ultimo.cola;
  R.racha = ultimo.racha;
  R.record = ultimo.record;
}
