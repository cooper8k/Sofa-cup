/** Modo "el que gana sigue": la fila, la racha, el récord y deshacer. */
import { colaActual, crearRey, ganaLocal, retrocederRey } from '../rey';
import { crearEquipo, deshacerPartido } from '../tabla';
import { equipo, jugarRey, torneoCon } from './fabrica';

function partida(...nombres: string[]) {
  const t = torneoCon(...nombres);
  t.rey = crearRey(t.equipos.map((e) => e.id));
  return t;
}

describe('la fila', () => {
  test('gana el que está en cancha: se queda y el que entró va al final', () => {
    const t = partida('Ana', 'Beto', 'Carla');
    jugarRey(t, 2, 0);
    expect(colaActual(t)).toEqual(['ana', 'carla', 'beto']);
    expect(t.rey!.racha).toBe(1);
  });

  test('gana el que entra: queda en cancha con racha 1 y el otro va al final', () => {
    const t = partida('Ana', 'Beto', 'Carla');
    jugarRey(t, 2, 0); // Ana 1 seguida
    jugarRey(t, 0, 1); // Carla le gana a Ana
    expect(colaActual(t)).toEqual(['carla', 'beto', 'ana']);
    expect(t.rey!.racha).toBe(1);
  });

  test('empate a penales: el que gana los penales se queda', () => {
    const t = partida('Ana', 'Beto', 'Carla');
    jugarRey(t, 1, 1, [3, 5]); // Beto gana por penales
    expect(colaActual(t)).toEqual(['beto', 'carla', 'ana']);
    expect(t.rey!.racha).toBe(1);
    expect(equipo(t, 'beto').pts).toBe(3);
    expect(equipo(t, 'ana').pts).toBe(0);
  });

  test('con solo 2 jugadores juegan siempre ellos', () => {
    const t = partida('Ana', 'Beto');
    jugarRey(t, 1, 0);
    jugarRey(t, 1, 0);
    expect(colaActual(t)).toEqual(['ana', 'beto']);
    expect(t.rey!.racha).toBe(2);
  });

  test('un jugador agregado después entra al final; uno eliminado sale de la fila', () => {
    const t = partida('Ana', 'Beto', 'Carla');
    t.equipos.push(crearEquipo('dani', 'Dani', ''));
    expect(colaActual(t)).toEqual(['ana', 'beto', 'carla', 'dani']);
    t.equipos = t.equipos.filter((e) => e.id !== 'beto');
    expect(colaActual(t)).toEqual(['ana', 'carla', 'dani']);
  });
});

describe('racha y récord', () => {
  test('el récord guarda la racha más larga aunque después se corte', () => {
    const t = partida('Ana', 'Beto', 'Carla');
    jugarRey(t, 1, 0); // Ana 1
    jugarRey(t, 1, 0); // Ana 2
    jugarRey(t, 1, 0); // Ana 3
    jugarRey(t, 0, 2); // la saca Carla o Beto
    expect(t.rey!.racha).toBe(1);
    expect(t.rey!.record).toEqual({ id: 'ana', nombre: 'Ana', n: 3 });
  });
});

describe('deshacer', () => {
  test('deshacer el último vuelve la fila, la racha, el récord y la tabla a como estaban', () => {
    const t = partida('Ana', 'Beto', 'Carla');
    jugarRey(t, 1, 0);
    const antes = JSON.parse(JSON.stringify({ rey: t.rey, equipos: t.equipos }));
    const m = jugarRey(t, 0, 3);
    deshacerPartido(t, m);
    retrocederRey(t, m.id);
    expect({ rey: t.rey, equipos: t.equipos }).toEqual(antes);
  });

  test('solo se puede deshacer el último partido', () => {
    const t = partida('Ana', 'Beto', 'Carla');
    const primero = jugarRey(t, 1, 0);
    jugarRey(t, 1, 0);
    const cola = colaActual(t);
    retrocederRey(t, primero.id);
    expect(colaActual(t)).toEqual(cola);
  });
});

describe('ganaLocal', () => {
  test.each([
    [{ gl: 1, gv: 0 }, true],
    [{ gl: 0, gv: 1 }, false],
    [{ gl: 2, gv: 2, penL: 4, penV: 3 }, true],
    [{ gl: 2, gv: 2, penL: 3, penV: 4 }, false],
    [{ gl: 2, gv: 2 }, null],
    [{ gl: 2, gv: 2, penL: 3, penV: 3 }, null],
  ])('%o → %s', (m, esperado) => expect(ganaLocal(m)).toBe(esperado));
});
