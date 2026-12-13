/** Tabla de posiciones: puntos, deshacer, penales y orden. */
import { aplicarPartido, deshacerPartido, dg, ordenados, resultadoLocal, ultimosResultados } from '../tabla';
import { equipo, jugar, torneoCon } from './fabrica';

describe('aplicarPartido', () => {
  test('victoria: 3 puntos al ganador, 0 al perdedor, goles a ambos', () => {
    const t = torneoCon('Ana', 'Beto');
    jugar(t, 'ana', 'beto', 3, 1);
    expect(equipo(t, 'ana')).toMatchObject({ pj: 1, pg: 1, pe: 0, pp: 0, gf: 3, gc: 1, pts: 3 });
    expect(equipo(t, 'beto')).toMatchObject({ pj: 1, pg: 0, pe: 0, pp: 1, gf: 1, gc: 3, pts: 0 });
  });

  test('empate: 1 punto a cada uno', () => {
    const t = torneoCon('Ana', 'Beto');
    jugar(t, 'ana', 'beto', 2, 2);
    expect(equipo(t, 'ana')).toMatchObject({ pe: 1, pts: 1 });
    expect(equipo(t, 'beto')).toMatchObject({ pe: 1, pts: 1 });
  });

  test('ganar por penales da 3 puntos y cuenta como victoria; los goles quedan como terminó', () => {
    const t = torneoCon('Ana', 'Beto');
    jugar(t, 'ana', 'beto', 1, 1, { penL: 3, penV: 4 });
    expect(equipo(t, 'beto')).toMatchObject({ pj: 1, pg: 1, pe: 0, pp: 0, gf: 1, gc: 1, pts: 3 });
    expect(equipo(t, 'ana')).toMatchObject({ pj: 1, pg: 0, pe: 0, pp: 1, gf: 1, gc: 1, pts: 0 });
    expect(dg(equipo(t, 'beto'))).toBe(0);
  });

  test('deshacer resta exactamente lo que se sumó (también con penales)', () => {
    const t = torneoCon('Ana', 'Beto');
    const m1 = jugar(t, 'ana', 'beto', 3, 1);
    const m2 = jugar(t, 'ana', 'beto', 0, 0, { penL: 5, penV: 4 });
    deshacerPartido(t, m2);
    deshacerPartido(t, m1);
    for (const e of t.equipos) expect(e).toMatchObject({ pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 });
    expect(t.partidos).toHaveLength(0);
  });

  test('nunca deja números negativos', () => {
    const t = torneoCon('Ana', 'Beto');
    const m = jugar(t, 'ana', 'beto', 2, 0);
    aplicarPartido(t, m, -1);
    aplicarPartido(t, m, -1);
    for (const e of t.equipos) expect(Math.min(e.pj, e.pts, e.gf, e.gc)).toBe(0);
  });

  test('si un jugador fue eliminado, el partido igual se suma al otro', () => {
    const t = torneoCon('Ana', 'Beto');
    t.equipos = t.equipos.filter((e) => e.id !== 'beto');
    jugar(t, 'ana', 'beto', 1, 0);
    expect(equipo(t, 'ana').pts).toBe(3);
  });
});

describe('resultadoLocal', () => {
  test.each([
    [{ gl: 2, gv: 1 }, 1],
    [{ gl: 0, gv: 3 }, -1],
    [{ gl: 1, gv: 1 }, 0],
    [{ gl: 1, gv: 1, penL: 4, penV: 2 }, 1],
    [{ gl: 1, gv: 1, penL: 2, penV: 4 }, -1],
    [{ gl: 1, gv: 1, penL: 3, penV: 3 }, 0], // penales iguales no deciden
    [{ gl: 2, gv: 0, penL: 0, penV: 5 }, 1], // con goles distintos, los penales no cuentan
  ])('%o → %i', (m, esperado) => {
    expect(resultadoLocal(m)).toBe(esperado);
  });
});

describe('ordenados', () => {
  test('ordena por puntos, luego diferencia de gol, luego goles a favor y luego nombre', () => {
    const t = torneoCon('Dani', 'Carla', 'Beto', 'Ana');
    const [d, c, b, a] = t.equipos;
    Object.assign(a, { pts: 6, gf: 5, gc: 2 }); // DG +3
    Object.assign(b, { pts: 6, gf: 7, gc: 4 }); // DG +3, más goles a favor
    Object.assign(c, { pts: 6, gf: 4, gc: 4 }); // DG 0
    Object.assign(d, { pts: 9, gf: 1, gc: 9 }); // más puntos
    expect(ordenados(t.equipos).map((e) => e.nombre)).toEqual(['Dani', 'Beto', 'Ana', 'Carla']);
  });

  test('empate total: por nombre', () => {
    const t = torneoCon('Zoe', 'Ana');
    expect(ordenados(t.equipos).map((e) => e.nombre)).toEqual(['Ana', 'Zoe']);
  });
});

describe('ultimosResultados', () => {
  test('guarda solo los últimos 5, del más antiguo al más nuevo, desde cada lado', () => {
    const t = torneoCon('Ana', 'Beto', 'Caro');
    jugar(t, 'ana', 'beto', 0, 1); // Ana P (este queda fuera)
    jugar(t, 'ana', 'caro', 2, 0); // G
    jugar(t, 'beto', 'ana', 1, 1); // E
    jugar(t, 'caro', 'ana', 3, 0); // P
    jugar(t, 'ana', 'beto', 1, 1, { penL: 5, penV: 4 }); // G por penales
    jugar(t, 'beto', 'ana', 2, 0); // P
    const forma = ultimosResultados(t.partidos);
    expect(forma.ana).toEqual(['G', 'E', 'P', 'G', 'P']);
    expect(forma.beto).toEqual(['G', 'E', 'P', 'G']);
    expect(forma.caro).toEqual(['P', 'G']);
  });

  test('sin partidos no hay resultados', () => {
    expect(ultimosResultados([])).toEqual({});
  });
});
