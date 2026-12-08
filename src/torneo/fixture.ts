/**
 * Fixture "todos contra todos" (round robin).
 */
import { buscarEquipo } from './tabla';
import type { PartidoFixture, Torneo } from './tipos';
import { nuevoId } from './utilidades';

/**
 * Arma el calendario con el método del círculo: en cada jornada todos juegan
 * una vez. Con un número impar de equipos, uno descansa por fecha.
 *
 * @param ids     ids de los equipos (ya mezclados si se quiere azar)
 * @param vuelta  si es true, agrega la segunda vuelta con la localía invertida
 */
export function roundRobin(ids: string[], vuelta: boolean): PartidoFixture[][] {
  // `null` = "descansa" cuando la cantidad es impar
  const t: (string | null)[] = [...ids];
  if (t.length % 2) t.push(null);

  const n = t.length;
  const jornadas: PartidoFixture[][] = [];

  for (let r = 0; r < n - 1; r++) {
    const partidos: PartidoFixture[] = [];
    for (let i = 0; i < n / 2; i++) {
      let a = t[i];
      let b = t[n - 1 - i];
      if (a === null || b === null) continue;
      // Alterna la localía para que nadie juegue siempre de local
      if ((i === 0 && r % 2) || (i > 0 && i % 2)) [a, b] = [b, a];
      partidos.push({ id: nuevoId(), local: a, visita: b, pid: '' });
    }
    jornadas.push(partidos);
    // Rota todos menos el primero
    t.splice(1, 0, t.pop()!);
  }

  if (vuelta) {
    const ida = jornadas.map((ms) =>
      ms.map((m) => ({ id: nuevoId(), local: m.visita, visita: m.local, pid: '' })),
    );
    jornadas.push(...ida);
  }
  return jornadas;
}

/** ¿Se puede jugar este partido? (no jugado y ambos equipos siguen existiendo) */
export function esJugable(t: Torneo, m: PartidoFixture): boolean {
  return !m.pid && !!buscarEquipo(t, m.local) && !!buscarEquipo(t, m.visita);
}

/** Primer partido pendiente del fixture, con el índice de su jornada. */
export function proximoPartido(t: Torneo): { m: PartidoFixture; j: number } | null {
  const F = t.fixture;
  if (!F) return null;
  for (let j = 0; j < F.jornadas.length; j++) {
    for (const m of F.jornadas[j]) if (esJugable(t, m)) return { m, j };
  }
  return null;
}

/**
 * Partido a mostrar como "actual": el elegido a mano (si sigue pendiente)
 * o, si no, el próximo del calendario.
 */
export function partidoActual(
  t: Torneo,
  elegido: string | null,
): { m: PartidoFixture; j: number; elegido: boolean } | null {
  const F = t.fixture;
  if (!F) return null;
  if (elegido) {
    for (let j = 0; j < F.jornadas.length; j++) {
      const m = F.jornadas[j].find((x) => x.id === elegido);
      if (m && esJugable(t, m)) return { m, j, elegido: true };
    }
  }
  const p = proximoPartido(t);
  return p ? { ...p, elegido: false } : null;
}
