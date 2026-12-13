/**
 * Lógica de la tabla de posiciones (liga).
 *
 * Las funciones que reciben `t: Torneo` y no devuelven nada lo MODIFICAN
 * directamente. El contexto (`TorneoContext`) siempre les pasa una copia,
 * así React detecta el cambio.
 */
import type { Resultado } from './estadisticas';
import type { Campo, Equipo, Partido, Torneo } from './tipos';
import { textos } from '@/idioma/actual';

/** Columnas numéricas en el orden en que se muestran. */
export const CAMPOS: Campo[] = ['pj', 'pg', 'pe', 'pp', 'gf', 'gc', 'pts'];

/** Diferencia de gol. */
export const dg = (e: Equipo) => e.gf - e.gc;

/**
 * Equipos ordenados por: puntos, diferencia de gol, goles a favor y,
 * si sigue el empate, por nombre.
 */
export function ordenados(equipos: Equipo[]): Equipo[] {
  return [...equipos].sort(
    (a, b) =>
      b.pts - a.pts || dg(b) - dg(a) || b.gf - a.gf || a.nombre.localeCompare(b.nombre, 'es'),
  );
}

/** Busca un equipo por id. */
export const buscarEquipo = (t: Torneo, id: string) => t.equipos.find((e) => e.id === id);

/** Nombre actual del equipo, o el de respaldo si ya fue eliminado. */
export function nombreDe(t: Torneo, id: string, respaldo?: string): string {
  return buscarEquipo(t, id)?.nombre || respaldo || textos().comun.eliminado;
}

/** Crea un equipo nuevo con todas las estadísticas en cero. */
export function crearEquipo(id: string, nombre: string, club: string): Equipo {
  return { id, nombre, club, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 };
}

/**
 * Resultado para el local: 1 gana, 0 empate, -1 pierde.
 * Si empataron en goles pero hay penales ("el que gana sigue"), los penales
 * deciden: el que los gana se lleva la victoria.
 */
export function resultadoLocal(m: Pick<Partido, 'gl' | 'gv' | 'penL' | 'penV'>): 1 | 0 | -1 {
  if (m.gl !== m.gv) return m.gl > m.gv ? 1 : -1;
  if (m.penL != null && m.penV != null && m.penL !== m.penV) return m.penL > m.penV ? 1 : -1;
  return 0;
}

/**
 * Últimos `n` resultados de cada equipo (del más antiguo al más nuevo),
 * contando solo los partidos de la tabla. Igual que en los puntos, ganar
 * por penales cuenta como victoria.
 */
export function ultimosResultados(partidos: Partido[], n = 5): Record<string, Resultado[]> {
  const forma: Record<string, Resultado[]> = {};
  const anotar = (id: string, r: 1 | 0 | -1) =>
    (forma[id] ??= []).push(r > 0 ? 'G' : r < 0 ? 'P' : 'E');
  for (const m of partidos) {
    const r = resultadoLocal(m);
    anotar(m.local, r);
    anotar(m.visita, r === 0 ? 0 : r > 0 ? -1 : 1);
  }
  for (const id in forma) forma[id] = forma[id].slice(-n);
  return forma;
}

/**
 * Suma (signo = 1) o resta (signo = -1) un partido a la tabla.
 * Restar sirve para "deshacer" un resultado. Nunca deja valores negativos.
 * Victoria = 3 puntos, empate = 1, derrota = 0. Ganar por penales cuenta
 * como victoria (3 puntos) y perderlos como derrota; los goles quedan
 * como terminó el partido.
 */
export function aplicarPartido(t: Torneo, m: Partido, signo: 1 | -1): void {
  const sumar = (e: Equipo | undefined, gf: number, gc: number, r: 1 | 0 | -1) => {
    if (!e) return; // el equipo pudo haber sido eliminado
    const mas = (k: Campo, cuanto = 1) => (e[k] = Math.max(0, e[k] + signo * cuanto));
    mas('pj');
    mas('gf', gf);
    mas('gc', gc);
    if (r > 0) mas('pg');
    else if (r === 0) mas('pe');
    else mas('pp');
    mas('pts', r > 0 ? 3 : r === 0 ? 1 : 0);
  };
  const r = resultadoLocal(m);
  sumar(buscarEquipo(t, m.local), m.gl, m.gv, r);
  sumar(buscarEquipo(t, m.visita), m.gv, m.gl, r === 0 ? 0 : r > 0 ? -1 : 1);
}

/**
 * Quita un partido: lo resta de la tabla, lo borra del historial y,
 * si venía del fixture, deja ese partido del fixture como "pendiente".
 */
export function deshacerPartido(t: Torneo, m: Partido): void {
  aplicarPartido(t, m, -1);
  t.partidos = t.partidos.filter((x) => x.id !== m.id);
  if (m.fx && t.fixture) {
    t.fixture.jornadas.flat().forEach((f) => {
      if (f.id === m.fx) f.pid = '';
    });
  }
}
