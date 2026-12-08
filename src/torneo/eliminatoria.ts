/**
 * Eliminatoria (llaves / bracket) de eliminación directa.
 */
import type { Cruce, Llave } from './tipos';
import { mezclar } from './utilidades';

/** Formatos posibles: [cantidad de equipos, texto]. */
export const FORMATOS: [Llave['size'], string][] = [
  [16, 'Octavos de final (16)'],
  [8, 'Cuartos de final (8)'],
  [4, 'Cuadrangular (4)'],
  [2, 'Final directa (2)'],
];

/** Nombre de la ronda según cuántos cruces tiene. */
export const nombreRonda = (cruces: number) =>
  ({ 8: 'Octavos', 4: 'Cuartos', 2: 'Semifinal', 1: 'Final' })[cruces] ?? `Ronda de ${cruces * 2}`;

const cruceVacio = (a = '', b = ''): Cruce => ({ a, b, ga: '', gb: '', pa: '', pb: '' });

/**
 * Ganador de un cruce, o '' si todavía no se puede saber.
 * Si empatan en goles, decide la tanda de penales.
 */
export function ganador(m: Cruce): string {
  if (!m.a || !m.b || m.ga === '' || m.gb === '') return '';
  if (m.ga !== m.gb) return m.ga > m.gb ? m.a : m.b;
  if (m.pa === '' || m.pb === '' || m.pa === m.pb) return '';
  return m.pa > m.pb ? m.a : m.b;
}

/** ¿El cruce terminó empatado y necesita penales? */
export const necesitaPenales = (m: Cruce) =>
  !!m.a && !!m.b && m.ga !== '' && m.gb !== '' && m.ga === m.gb;

/**
 * Pasa los ganadores a la siguiente ronda (modifica la llave).
 * Si en un cruce cambia alguno de los equipos, ese cruce se limpia.
 */
export function propagar(llave: Llave): void {
  const R = llave.rounds;
  // Si ya no hay empate, los penales sobran
  R.flat().forEach((m) => {
    if (m.ga !== '' && m.gb !== '' && m.ga !== m.gb) m.pa = m.pb = '';
  });
  for (let r = 1; r < R.length; r++) {
    R[r].forEach((m, j) => {
      const a = ganador(R[r - 1][2 * j]);
      const b = ganador(R[r - 1][2 * j + 1]);
      if (m.a !== a || m.b !== b) Object.assign(m, cruceVacio(a, b));
    });
  }
}

/**
 * Orden clásico de siembra: 1 vs último, 2 vs penúltimo..., ubicados para
 * que los mejores se crucen lo más tarde posible.
 * Ej.: n=8 → [1,8,4,5,2,7,3,6]
 */
export function ordenSiembra(n: number): number[] {
  let s = [1, 2];
  while (s.length < n) {
    const k = s.length * 2;
    s = s.flatMap((x) => [x, k + 1 - x]);
  }
  return s;
}

/**
 * Crea una llave nueva.
 * @param nombres  equipos ya ordenados por la tabla (se toman los primeros `size`)
 * @param modo     'tabla' = siembra por posición, 'azar' = sorteo
 */
export function crearLlave(nombres: string[], size: Llave['size'], modo: 'tabla' | 'azar'): Llave {
  const eq = nombres.slice(0, size);
  const orden = modo === 'azar' ? mezclar(eq) : ordenSiembra(size).map((s) => eq[s - 1]);

  const rounds: Cruce[][] = [
    Array.from({ length: size / 2 }, (_, i) => cruceVacio(orden[2 * i], orden[2 * i + 1])),
  ];
  for (let n = size / 4; n >= 1; n /= 2) {
    rounds.push(Array.from({ length: n }, () => cruceVacio()));
  }
  return { size, rounds };
}

/** Campeón de la llave, o '' si la final no está definida. */
export const campeon = (llave: Llave) => ganador(llave.rounds[llave.rounds.length - 1][0]);
