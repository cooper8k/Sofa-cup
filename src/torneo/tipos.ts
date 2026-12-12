/**
 * Tipos del dominio del torneo.
 *
 * El estado completo de la app es un único objeto `Torneo` que se guarda
 * como JSON (en el dispositivo y en los respaldos exportados). Mantener la
 * forma igual a la del HTML original permite importar respaldos viejos.
 */

/** Estadísticas numéricas de un equipo en la tabla. */
export type Campo = 'pj' | 'pg' | 'pe' | 'pp' | 'gf' | 'gc' | 'pts';

/** Un jugador o equipo de la liga. */
export type Equipo = {
  id: string;
  nombre: string;
  /** Club con el que juega (opcional, p. ej. en un videojuego). */
  club: string;
} & Record<Campo, number>;

/** Un partido ya jugado y sumado a la tabla. */
export type Partido = {
  id: string;
  /** id del equipo local */
  local: string;
  /** id del equipo visitante */
  visita: string;
  gl: number; // goles local
  gv: number; // goles visita
  /** Nombres al momento de jugarse (por si después se elimina el equipo). */
  nl: string;
  nv: string;
  /** id del partido del fixture al que corresponde ('' si se anotó a mano, 'rey' si es de "el que gana sigue"). */
  fx: string;
  /**
   * Penales de local y visita, solo si empataron y se definió así
   * ("el que gana sigue"). En la tabla sigue contando como empate.
   */
  penL?: number;
  penV?: number;
};

/** Un partido programado en el fixture (todavía jugado o no). */
export type PartidoFixture = {
  id: string;
  local: string;
  visita: string;
  /** id del `Partido` con el resultado ('' si aún no se juega). */
  pid: string;
};

/** Calendario todos contra todos. */
export type Fixture = {
  vuelta: boolean;
  /** Cada jornada ("fecha") es una lista de partidos. */
  jornadas: PartidoFixture[][];
};

/** Un goleador vacío se guarda como '' para distinguirlo de 0. */
export type Gol = number | '';

/** Un cruce de la eliminatoria. `a` y `b` son nombres de equipo. */
export type Cruce = {
  a: string;
  b: string;
  ga: Gol; // goles de a
  gb: Gol; // goles de b
  pa: Gol; // penales de a (solo si empatan)
  pb: Gol; // penales de b
};

/** Llave de eliminación directa. `rounds[0]` es la primera ronda. */
export type Llave = {
  size: 2 | 4 | 8 | 16;
  rounds: Cruce[][];
};

/**
 * Modo "el que gana sigue": una cola de jugadores. El primero está en
 * cancha defendiendo, el segundo entra a desafiarlo y el resto espera.
 * El que gana se queda; el que pierde va al final de la cola. Si empatan,
 * se definen por penales en el mismo partido.
 */
export type ReyDeCancha = {
  /** Orden actual: [0] en cancha, [1] el que entra, el resto en espera. */
  cola: string[];
  /** Victorias seguidas del que está en cancha. */
  racha: number;
  /** Mejor racha del modo (quién y cuántas victorias seguidas). */
  record: { id: string; nombre: string; n: number } | null;
  /** Estado ANTES de cada partido jugado, para poder deshacer el último. */
  pasos: { pid: string; cola: string[]; racha: number; record: ReyDeCancha['record'] }[];
};

/** Pestaña abierta: liga, fixture, eliminatoria (copa), estadísticas o jugadores. */
export type Vista = 'liga' | 'fix' | 'copa' | 'stats' | 'jug';

/** Estado completo de UN torneo (también es el formato de los respaldos). */
export type Torneo = {
  titulo: string;
  equipos: Equipo[];
  partidos: Partido[];
  llave: Llave | null;
  fixture: Fixture | null;
  /** Modo "el que gana sigue" (null si no se está jugando). */
  rey: ReyDeCancha | null;
  vista: Vista;
};

/** Un torneo guardado dentro de la biblioteca. */
export type TorneoGuardado = {
  id: string;
  torneo: Torneo;
  /** Última modificación (ms desde 1970), para ordenar la lista. */
  actualizado: number;
};

/**
 * Todo lo que guarda la app: varios torneos ("Copa Psicola",
 * "Liga Fin de Semana"...) y cuál está abierto.
 */
export type Biblioteca = {
  activo: string;
  torneos: TorneoGuardado[];
};
