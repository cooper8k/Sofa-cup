/** Fixture todos contra todos y eliminatoria. */
import { campeon, crearLlave, ganador, necesitaPenales, ordenSiembra, propagar } from '../eliminatoria';
import { partidoActual, proximoPartido, roundRobin } from '../fixture';
import { torneoCon } from './fabrica';

/** Cada pareja (sin importar localía) como texto ordenado "a-b". */
const pareja = (a: string, b: string) => [a, b].sort().join('-');

describe('roundRobin', () => {
  test('con 4 jugadores: 3 fechas de 2 partidos y cada pareja se enfrenta una vez', () => {
    const jornadas = roundRobin(['a', 'b', 'c', 'd'], false);
    expect(jornadas).toHaveLength(3);
    jornadas.forEach((j) => expect(j).toHaveLength(2));
    const parejas = jornadas.flat().map((m) => pareja(m.local, m.visita));
    expect(new Set(parejas).size).toBe(6);
  });

  test('en cada fecha nadie juega dos veces', () => {
    for (const j of roundRobin(['a', 'b', 'c', 'd', 'e', 'f'], false)) {
      const ids = j.flatMap((m) => [m.local, m.visita]);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  test('con 5 jugadores (impar): 5 fechas, uno descansa en cada una', () => {
    const jornadas = roundRobin(['a', 'b', 'c', 'd', 'e'], false);
    expect(jornadas).toHaveLength(5);
    jornadas.forEach((j) => expect(j).toHaveLength(2));
    expect(new Set(jornadas.flat().map((m) => pareja(m.local, m.visita))).size).toBe(10);
  });

  test('ida y vuelta: el doble de fechas y la vuelta con la localía invertida', () => {
    const jornadas = roundRobin(['a', 'b', 'c', 'd'], true);
    expect(jornadas).toHaveLength(6);
    const ida = jornadas.slice(0, 3).flat();
    const vuelta = jornadas.slice(3).flat();
    ida.forEach((m, i) => {
      expect(vuelta[i].local).toBe(m.visita);
      expect(vuelta[i].visita).toBe(m.local);
    });
  });
});

describe('próximo partido del fixture', () => {
  test('salta los jugados y los de jugadores eliminados; respeta el elegido a mano', () => {
    const t = torneoCon('A', 'B', 'C', 'D');
    t.fixture = { vuelta: false, jornadas: roundRobin(['a', 'b', 'c', 'd'], false) };
    const [p1, p2] = t.fixture.jornadas[0];
    p1.pid = 'jugado';
    expect(proximoPartido(t)?.m.id).toBe(p2.id);

    const deLaFecha2 = t.fixture.jornadas[1][0];
    expect(partidoActual(t, deLaFecha2.id)).toMatchObject({ elegido: true, j: 1 });

    t.fixture.jornadas.flat().forEach((m) => (m.pid = 'jugado'));
    expect(proximoPartido(t)).toBeNull();
  });
});

describe('eliminatoria', () => {
  test('orden de siembra clásico', () => {
    expect(ordenSiembra(4)).toEqual([1, 4, 2, 3]);
    expect(ordenSiembra(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6]);
  });

  test('crearLlave por tabla: el 1° contra el último y rondas vacías después', () => {
    const llave = crearLlave(['A', 'B', 'C', 'D', 'E'], 4, 'tabla');
    expect(llave.rounds).toHaveLength(2);
    expect(llave.rounds[0].map((c) => [c.a, c.b])).toEqual([
      ['A', 'D'],
      ['B', 'C'],
    ]);
    expect(llave.rounds[1][0]).toMatchObject({ a: '', b: '' });
  });

  test('ganador por goles o por penales', () => {
    const cruce = { a: 'A', b: 'B', ga: 1, gb: 1, pa: '' as const, pb: '' as const };
    expect(necesitaPenales(cruce)).toBe(true);
    expect(ganador(cruce)).toBe('');
    expect(ganador({ ...cruce, pa: 3, pb: 2 })).toBe('A');
    expect(ganador({ ...cruce, ga: 0, gb: 2 })).toBe('B');
  });

  test('propagar: el ganador pasa a la final y sale el campeón', () => {
    const llave = crearLlave(['A', 'B', 'C', 'D'], 4, 'tabla');
    Object.assign(llave.rounds[0][0], { ga: 2, gb: 0 }); // A
    Object.assign(llave.rounds[0][1], { ga: 1, gb: 1, pa: 2, pb: 4 }); // C por penales
    propagar(llave);
    expect(llave.rounds[1][0]).toMatchObject({ a: 'A', b: 'C' });

    Object.assign(llave.rounds[1][0], { ga: 0, gb: 1 });
    propagar(llave);
    expect(campeon(llave)).toBe('C');
  });

  test('propagar: si cambia un resultado, la ronda siguiente se limpia y los penales sobrantes se borran', () => {
    const llave = crearLlave(['A', 'B', 'C', 'D'], 4, 'tabla');
    Object.assign(llave.rounds[0][0], { ga: 2, gb: 0 });
    Object.assign(llave.rounds[0][1], { ga: 3, gb: 0 });
    propagar(llave);
    Object.assign(llave.rounds[1][0], { ga: 1, gb: 0 });

    // Ahora D le gana a A: la final cambia y se vacía
    Object.assign(llave.rounds[0][0], { ga: 0, gb: 1, pa: 4, pb: 3 });
    propagar(llave);
    expect(llave.rounds[0][0]).toMatchObject({ pa: '', pb: '' });
    expect(llave.rounds[1][0]).toMatchObject({ a: 'D', b: 'B', ga: '', gb: '' });
  });
});
