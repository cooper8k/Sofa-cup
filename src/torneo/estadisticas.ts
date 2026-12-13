/**
 * Estadísticas de los jugadores, calculadas a partir de los partidos
 * registrados (fixture, el que gana sigue, anotados a mano y eliminatoria).
 *
 * Un empate definido por penales (eliminatoria o "el que gana sigue")
 * cuenta como empate.
 */
import { FX_REY } from './rey';
import { resultadoLocal } from './tabla';
import type { Equipo, Torneo } from './tipos';
import { textos } from '@/idioma/actual';

export type Resultado = 'G' | 'E' | 'P';

/** Partidos seguidos sin perder que hacen falta para hablar de "invicto". */
export const MIN_INVICTO = 2;

/** Un partido visto de forma neutra: `a` contra `b`. */
export type PartidoStats = {
  a: string; // id del jugador a
  b: string; // id del jugador b
  ga: number;
  gb: number;
  tipo: 'Fixture' | 'Manual' | 'Eliminatoria' | 'Gana sigue';
  /** Penales "4-3" si se definió así; '' si no. */
  pen: string;
  /**
   * Resultado para `a`: 1 gana, 0 empate, -1 pierde. En "el que gana sigue"
   * ganar por penales es victoria (como en la tabla); en la eliminatoria un
   * empate definido por penales sigue contando como empate.
   */
  res: 1 | 0 | -1;
};

type Marca = { yo: number; el: number; riv: string };
/** Marca + el resultado desde ese lado. */
type Lado = Marca & { r: Resultado };
type Balance = { g: number; e: number; p: number };

export type StatsJugador = {
  pj: number;
  g: number;
  e: number;
  p: number;
  gf: number;
  gc: number;
  /**
   * Valla invicta actual: partidos SEGUIDOS sin recibir goles que llega
   * hasta el último partido (0 si en el último recibió goles).
   */
  vallaActual: number;
  /** Mejor valla invicta: la racha más larga de partidos seguidos sin recibir goles. */
  mejorValla: number;
  /**
   * Invicto actual: partidos seguidos sin perder (empates incluidos) que
   * llega hasta el último partido. 0 si no hay invicto (menos de 2 al hilo).
   */
  rachaInvicta: number;
  /** Mejor invicto: la racha más larga de partidos seguidos sin perder (0 si nunca llegó a 2). */
  mejorInvicta: number;
  /** Resultados en orden, del más antiguo al más nuevo. */
  res: Resultado[];
  pv: number; // % de victorias (0 a 1)
  gfp: number; // goles a favor por partido
  gcp: number; // goles en contra por partido
  mejor: (Marca & { d: number }) | null; // mayor goleada
  peor: (Marca & { d: number }) | null; // peor derrota
  racha: { r: Resultado; n: number } | null; // racha actual
  mejorRacha: number; // más victorias seguidas
  /** Rival al que más le ganó. */
  favorito: { id: string; veces: number } | null;
  /** Rival con el que más perdió ("su papá"). */
  papa: { id: string; veces: number } | null;
};

/** Junta todos los partidos con resultado del torneo. */
export function partidosStats(torneo: Torneo): PartidoStats[] {
  const existe = new Set(torneo.equipos.map((e) => e.id));
  const ms: PartidoStats[] = torneo.partidos.map((m) => ({
    a: m.local,
    b: m.visita,
    ga: m.gl,
    gb: m.gv,
    tipo: m.fx === FX_REY ? 'Gana sigue' : m.fx ? 'Fixture' : 'Manual',
    pen: m.penL != null && m.penV != null ? `${m.penL}-${m.penV}` : '',
    res: resultadoLocal(m),
  }));

  // La eliminatoria guarda nombres: se buscan los ids
  const idDe = (nombre: string) => torneo.equipos.find((e) => e.nombre === nombre)?.id;
  torneo.llave?.rounds.forEach((ronda) =>
    ronda.forEach((c) => {
      const a = idDe(c.a);
      const b = idDe(c.b);
      if (!a || !b || c.ga === '' || c.gb === '') return;
      const pen = c.ga === c.gb && c.pa !== '' && c.pb !== '' ? `${c.pa}-${c.pb}` : '';
      ms.push({ a, b, ga: c.ga, gb: c.gb, tipo: 'Eliminatoria', pen, res: c.ga > c.gb ? 1 : c.ga < c.gb ? -1 : 0 });
    }),
  );

  return ms.filter((m) => existe.has(m.a) && existe.has(m.b));
}

/** Un partido desde el lado del jugador `id`. */
export function lado(m: PartidoStats, id: string): Lado {
  const deA = m.a === id;
  const res = deA ? m.res : -m.res;
  const r: Resultado = res > 0 ? 'G' : res < 0 ? 'P' : 'E';
  return deA ? { yo: m.ga, el: m.gb, riv: m.b, r } : { yo: m.gb, el: m.ga, riv: m.a, r };
}

export function statsDe(id: string, ms: PartidoStats[]): StatsJugador {
  const s: StatsJugador = {
    pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, vallaActual: 0, mejorValla: 0, rachaInvicta: 0, mejorInvicta: 0, res: [],
    pv: 0, gfp: 0, gcp: 0, mejor: null, peor: null, racha: null, mejorRacha: 0,
    favorito: null, papa: null,
  };
  const vsRival: Record<string, Balance> = {};

  for (const m of ms) {
    if (m.a !== id && m.b !== id) continue;
    const { yo, el, riv, r } = lado(m, id);
    s.pj++;
    if (r === 'G') s.g++;
    else if (r === 'E') s.e++;
    else s.p++;
    s.gf += yo;
    s.gc += el;
    // Valla invicta: un gol recibido corta la racha
    s.vallaActual = el === 0 ? s.vallaActual + 1 : 0;
    s.mejorValla = Math.max(s.mejorValla, s.vallaActual);
    s.res.push(r);

    const d = yo - el;
    if (d > 0 && (!s.mejor || d > s.mejor.d || (d === s.mejor.d && yo > s.mejor.yo))) s.mejor = { d, yo, el, riv };
    if (d < 0 && (!s.peor || d < s.peor.d)) s.peor = { d, yo, el, riv };

    const v = (vsRival[riv] ??= { g: 0, e: 0, p: 0 });
    if (r === 'G') v.g++;
    else if (r === 'E') v.e++;
    else v.p++;
  }

  if (s.pj) {
    s.pv = s.g / s.pj;
    s.gfp = s.gf / s.pj;
    s.gcp = s.gc / s.pj;
  }

  // Racha actual: cuántos resultados iguales seguidos al final
  const ultimo = s.res.at(-1);
  if (ultimo) {
    let n = 0;
    for (let k = s.res.length - 1; k >= 0 && s.res[k] === ultimo; k--) n++;
    s.racha = { r: ultimo, n };
  }

  // Mejor racha de victorias
  let actual = 0;
  for (const r of s.res) {
    actual = r === 'G' ? actual + 1 : 0;
    s.mejorRacha = Math.max(s.mejorRacha, actual);
  }

  // Invicto: partidos SEGUIDOS sin perder (ganados o empatados). Una derrota
  // lo corta, y solo cuenta como invicto desde MIN_INVICTO partidos al hilo.
  let invicta = 0;
  for (const r of s.res) {
    invicta = r === 'P' ? 0 : invicta + 1;
    s.mejorInvicta = Math.max(s.mejorInvicta, invicta);
  }
  s.rachaInvicta = invicta >= MIN_INVICTO ? invicta : 0;
  if (s.mejorInvicta < MIN_INVICTO) s.mejorInvicta = 0;

  const rivales = Object.entries(vsRival);
  const fav = rivales.filter(([, v]) => v.g > 0).sort((x, y) => y[1].g - x[1].g || x[1].p - y[1].p)[0];
  const papa = rivales.filter(([, v]) => v.p > 0).sort((x, y) => y[1].p - x[1].p || x[1].g - y[1].g)[0];
  s.favorito = fav ? { id: fav[0], veces: fav[1].g } : null;
  s.papa = papa ? { id: papa[0], veces: papa[1].p } : null;
  return s;
}

/** Ranking: solo jugadores con partidos, por % de victorias, goles a favor y goles en contra. */
export function ranking(equipos: Equipo[], ms: PartidoStats[]) {
  return equipos
    .map((e) => ({ e, s: statsDe(e.id, ms) }))
    .filter((x) => x.s.pj > 0)
    .sort((x, y) => y.s.pv - x.s.pv || y.s.gfp - x.s.gfp || x.s.gcp - y.s.gcp);
}

/** Resumen de los partidos entre dos jugadores. */
export function caraACara(idA: string, idB: string, ms: PartidoStats[]) {
  const entre = ms.filter((m) => (m.a === idA && m.b === idB) || (m.a === idB && m.b === idA));
  let ganaA = 0;
  let ganaB = 0;
  let empates = 0;
  let golesA = 0;
  let golesB = 0;
  let mayor: { dif: number; ganador: string; yo: number; el: number } | null = null;
  for (const m of entre) {
    const x = lado(m, idA);
    golesA += x.yo;
    golesB += x.el;
    if (x.r === 'G') ganaA++;
    else if (x.r === 'P') ganaB++;
    else empates++;
    const dif = Math.abs(x.yo - x.el);
    if (dif && (!mayor || dif > mayor.dif)) {
      mayor = x.yo > x.el
        ? { dif, ganador: idA, yo: x.yo, el: x.el }
        : { dif, ganador: idB, yo: x.el, el: x.yo };
    }
  }
  return { entre, ganaA, ganaB, empates, golesA, golesB, mayor };
}

/** Número con hasta 2 decimales, con el separador del idioma: 1,5 · 2 · 0,33 (en inglés 1.5 · 2 · 0.33). */
export function decimal(n: number): string {
  return n.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1').replace('.', textos().decimal);
}

/** Porcentaje entero: 0.666 → "67%". */
export function porcentaje(n: number): string {
  return `${Math.round(n * 100)}%`;
}
