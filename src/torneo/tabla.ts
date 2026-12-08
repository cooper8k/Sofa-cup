/**
 * Lógica de la tabla de posiciones (liga).
 *
 * Las funciones que reciben `t: Torneo` y no devuelven nada lo MODIFICAN
 * directamente. El contexto (`TorneoContext`) siempre les pasa una copia,
 * así React detecta el cambio.
 */
import type { Campo, Equipo, Partido, Torneo } from './tipos';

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
  return buscarEquipo(t, id)?.nombre || respaldo || '(eliminado)';
}

/** Crea un equipo nuevo con todas las estadísticas en cero. */
export function crearEquipo(id: string, nombre: string, club: string): Equipo {
  return { id, nombre, club, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 };
}

/**
 * Suma (signo = 1) o resta (signo = -1) un partido a la tabla.
 * Restar sirve para "deshacer" un resultado. Nunca deja valores negativos.
 * Victoria = 3 puntos, empate = 1, derrota = 0.
 */
export function aplicarPartido(t: Torneo, m: Partido, signo: 1 | -1): void {
  const sumar = (e: Equipo | undefined, gf: number, gc: number) => {
    if (!e) return; // el equipo pudo haber sido eliminado
    const mas = (k: Campo, cuanto = 1) => (e[k] = Math.max(0, e[k] + signo * cuanto));
    mas('pj');
    mas('gf', gf);
    mas('gc', gc);
    if (gf > gc) mas('pg');
    else if (gf === gc) mas('pe');
    else mas('pp');
    mas('pts', gf > gc ? 3 : gf === gc ? 1 : 0);
  };
  sumar(buscarEquipo(t, m.local), m.gl, m.gv);
  sumar(buscarEquipo(t, m.visita), m.gv, m.gl);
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
