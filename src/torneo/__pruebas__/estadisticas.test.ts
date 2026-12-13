/** Estadísticas: totales, promedios, rachas, invicto, ranking y uno vs uno. */
import {
  caraACara,
  decimal,
  partidosStats,
  porcentaje,
  ranking,
  statsDe,
  type PartidoStats,
  type Resultado,
} from '../estadisticas';
import { torneoCon, jugar, jugarRey } from './fabrica';
import { crearRey } from '../rey';

/**
 * Partidos de 'yo' contra 'rival' a partir de una secuencia de resultados,
 * del más antiguo al más nuevo: G = 1-0, E = 0-0, P = 0-1.
 */
function secuencia(...res: Resultado[]): PartidoStats[] {
  return res.map((r) => ({
    a: 'yo',
    b: 'rival',
    ga: r === 'G' ? 1 : 0,
    gb: r === 'P' ? 1 : 0,
    tipo: 'Manual',
    pen: '',
    res: r === 'G' ? 1 : r === 'P' ? -1 : 0,
  }));
}

describe('statsDe: totales y promedios', () => {
  test('cuenta partidos, goles, valla invicta y promedios', () => {
    const t = torneoCon('Ana', 'Beto', 'Carla');
    jugar(t, 'ana', 'beto', 3, 0); // G, valla invicta
    jugar(t, 'carla', 'ana', 2, 2); // E
    jugar(t, 'ana', 'carla', 0, 1); // P
    const s = statsDe('ana', partidosStats(t));
    expect(s).toMatchObject({ pj: 3, g: 1, e: 1, p: 1, gf: 5, gc: 3, vallaActual: 0, mejorValla: 1 });
    expect(decimal(s.gfp)).toBe('1,67');
    expect(decimal(s.gcp)).toBe('1');
    expect(porcentaje(s.pv)).toBe('33%');
    expect(s.res).toEqual(['G', 'E', 'P']);
  });

  test('mayor goleada y peor derrota', () => {
    const t = torneoCon('Ana', 'Beto', 'Carla');
    jugar(t, 'ana', 'beto', 2, 1);
    jugar(t, 'ana', 'carla', 4, 0);
    jugar(t, 'beto', 'ana', 3, 0);
    const s = statsDe('ana', partidosStats(t));
    expect(s.mejor).toMatchObject({ yo: 4, el: 0, riv: 'carla' });
    expect(s.peor).toMatchObject({ yo: 0, el: 3, riv: 'beto' });
  });

  test('cliente favorito y "su papá"', () => {
    const t = torneoCon('Ana', 'Beto', 'Carla');
    jugar(t, 'ana', 'beto', 1, 0);
    jugar(t, 'ana', 'beto', 2, 0);
    jugar(t, 'ana', 'carla', 0, 1);
    const s = statsDe('ana', partidosStats(t));
    expect(s.favorito).toEqual({ id: 'beto', veces: 2 });
    expect(s.papa).toEqual({ id: 'carla', veces: 1 });
  });

  test('sin partidos: todo en cero y sin dividir por cero', () => {
    const s = statsDe('yo', []);
    expect(s).toMatchObject({ pj: 0, pv: 0, gfp: 0, gcp: 0, racha: null, mejorRacha: 0 });
  });
});

describe('rachas', () => {
  test('racha actual y mejor racha de victorias', () => {
    const s = statsDe('yo', secuencia('G', 'G', 'G', 'P', 'G', 'G'));
    expect(s.racha).toEqual({ r: 'G', n: 2 });
    expect(s.mejorRacha).toBe(3);
  });
});

describe('valla invicta: partidos SEGUIDOS sin recibir goles', () => {
  test.each<[[number, number][], number, number]>([
    [[[1, 0], [2, 0], [0, 1]], 0, 2], // dos seguidas y luego recibió: se corta
    [[[0, 1], [3, 0], [0, 0]], 2, 2], // el 0-0 también cuenta
    [[[1, 0], [1, 1], [2, 0], [1, 0], [4, 0]], 3, 3], // NO suma las separadas
    [[[2, 1], [3, 2]], 0, 0],
  ])('%j → actual %i, mejor %i', (marcadores, actual, mejor) => {
    const t = torneoCon('Ana', 'Beto');
    for (const [a, b] of marcadores) jugar(t, 'ana', 'beto', a, b);
    const s = statsDe('ana', partidosStats(t));
    expect(s.vallaActual).toBe(actual);
    expect(s.mejorValla).toBe(mejor);
  });
});

describe('invicto: partidos SEGUIDOS sin perder, desde 2', () => {
  test.each<[Resultado[], number, number]>([
    [['G', 'P', 'E'], 0, 0], // solo 1 sin perder al hilo: no hay invicto
    [['P', 'G', 'E'], 2, 2], // ganó y empató seguidos
    [['G', 'E', 'E', 'P', 'G'], 0, 3], // la derrota cortó un invicto de 3
    [['E', 'E', 'E', 'E'], 4, 4], // los empates cuentan
    [['P', 'P'], 0, 0],
    [['G'], 0, 0],
  ])('%j → actual %i, mejor %i', (res, actual, mejor) => {
    const s = statsDe('yo', secuencia(...res));
    expect(s.rachaInvicta).toBe(actual);
    expect(s.mejorInvicta).toBe(mejor);
  });
});

describe('penales', () => {
  test('en "el que gana sigue", ganar por penales es victoria (como en la tabla)', () => {
    const t = torneoCon('Ana', 'Beto');
    t.rey = crearRey(['ana', 'beto']);
    jugarRey(t, 1, 1, [4, 3]);
    const ms = partidosStats(t);
    expect(ms[0]).toMatchObject({ tipo: 'Gana sigue', pen: '4-3', res: 1 });
    expect(statsDe('ana', ms)).toMatchObject({ g: 1, e: 0, p: 0 });
    expect(statsDe('beto', ms)).toMatchObject({ g: 0, e: 0, p: 1 });
  });

  test('en la eliminatoria, un empate definido por penales sigue siendo empate', () => {
    const t = torneoCon('Ana', 'Beto');
    t.llave = { size: 2, rounds: [[{ a: 'Ana', b: 'Beto', ga: 2, gb: 2, pa: 5, pb: 4 }]] };
    const ms = partidosStats(t);
    expect(ms[0]).toMatchObject({ tipo: 'Eliminatoria', pen: '5-4', res: 0 });
    expect(statsDe('ana', ms).e).toBe(1);
  });
});

describe('partidosStats', () => {
  test('junta liga, fixture y eliminatoria, y descarta jugadores eliminados', () => {
    const t = torneoCon('Ana', 'Beto', 'Carla');
    jugar(t, 'ana', 'beto', 1, 0);
    jugar(t, 'ana', 'carla', 1, 0, { fx: 'f1' });
    t.llave = {
      size: 2,
      rounds: [[{ a: 'Beto', b: 'Carla', ga: 3, gb: 1, pa: '', pb: '' }]],
    };
    expect(partidosStats(t).map((m) => m.tipo)).toEqual(['Manual', 'Fixture', 'Eliminatoria']);

    t.equipos = t.equipos.filter((e) => e.id !== 'carla');
    expect(partidosStats(t)).toHaveLength(1);
  });

  test('los cruces de la eliminatoria sin goles no cuentan', () => {
    const t = torneoCon('Ana', 'Beto');
    t.llave = { size: 2, rounds: [[{ a: 'Ana', b: 'Beto', ga: '', gb: '', pa: '', pb: '' }]] };
    expect(partidosStats(t)).toHaveLength(0);
  });
});

describe('ranking', () => {
  test('ordena por % de victorias y deja fuera a quien no jugó', () => {
    const t = torneoCon('Ana', 'Beto', 'Carla', 'Dani');
    jugar(t, 'ana', 'beto', 1, 0);
    jugar(t, 'carla', 'ana', 1, 0);
    jugar(t, 'carla', 'beto', 2, 0);
    const filas = ranking(t.equipos, partidosStats(t));
    expect(filas.map((f) => f.e.nombre)).toEqual(['Carla', 'Ana', 'Beto']);
  });
});

describe('caraACara', () => {
  test('victorias, empates, goles y mayor goleada entre dos jugadores', () => {
    const t = torneoCon('Ana', 'Beto', 'Carla');
    jugar(t, 'ana', 'beto', 3, 0);
    jugar(t, 'beto', 'ana', 1, 1);
    jugar(t, 'beto', 'ana', 2, 1);
    jugar(t, 'ana', 'carla', 9, 0); // no es entre ellos
    const h = caraACara('ana', 'beto', partidosStats(t));
    expect(h).toMatchObject({ ganaA: 1, ganaB: 1, empates: 1, golesA: 5, golesB: 3 });
    expect(h.entre).toHaveLength(3);
    expect(h.mayor).toEqual({ dif: 3, ganador: 'ana', yo: 3, el: 0 });
  });
});

describe('formatos', () => {
  test.each([
    [1.5, '1,5'],
    [2, '2'],
    [0.333, '0,33'],
    [1.1, '1,1'],
  ])('decimal(%d) = %s', (n, texto) => expect(decimal(n)).toBe(texto));

  test('porcentaje redondea', () => {
    expect(porcentaje(2 / 3)).toBe('67%');
    expect(porcentaje(0)).toBe('0%');
  });
});
