/** Idiomas: los dos diccionarios están completos y la lógica usa el idioma activo. */
import { fijarTextos } from '@/idioma/actual';
import { en } from '@/idioma/en';
import { es } from '@/idioma/es';
import { FORMATOS, nombreRonda } from '../eliminatoria';
import { decimal } from '../estadisticas';

/** Todas las rutas de claves de un objeto ("stats.columnas.0", "avisos.creado"...). */
function claves(o: unknown, prefijo = ''): string[] {
  if (o && typeof o === 'object') {
    return Object.entries(o).flatMap(([k, v]) => claves(v, prefijo ? `${prefijo}.${k}` : k));
  }
  return [`${prefijo}:${typeof o}`];
}

afterEach(() => fijarTextos(es));

describe('diccionarios', () => {
  test('inglés y español tienen las mismas claves, del mismo tipo', () => {
    expect(claves(en).sort()).toEqual(claves(es).sort());
  });

  test('ningún texto queda vacío', () => {
    for (const d of [es, en]) {
      const vacios = claves(d).filter((c) => c.endsWith(':string')).filter((c) => {
        const valor = c
          .split(':')[0]
          .split('.')
          .reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], d);
        return !(valor as string).trim();
      });
      expect(vacios).toEqual([]);
    }
  });

  test('cada formato de eliminatoria tiene su texto', () => {
    for (const s of FORMATOS) {
      expect(es.copa.formatos[s]).toBeTruthy();
      expect(en.copa.formatos[s]).toBeTruthy();
    }
  });

  test('los plurales cambian con la cantidad', () => {
    expect(es.comun.partidos(1)).toBe('1 partido');
    expect(es.comun.partidos(3)).toBe('3 partidos');
    expect(en.comun.partidos(1)).toBe('1 match');
    expect(en.comun.partidos(3)).toBe('3 matches');
    expect(es.stats.racha('E', 2)).toBe('2 empates seguidos');
    expect(en.stats.racha('P', 1)).toBe('1 loss in a row');
  });
});

describe('la lógica sigue al idioma activo', () => {
  test('separador decimal: coma en español, punto en inglés', () => {
    expect(decimal(5 / 3)).toBe('1,67');
    expect(decimal(1.5)).toBe('1,5');
    fijarTextos(en);
    expect(decimal(5 / 3)).toBe('1.67');
    expect(decimal(1.5)).toBe('1.5');
    expect(decimal(2)).toBe('2');
  });

  test('nombres de las rondas', () => {
    expect(nombreRonda(2)).toBe('Semifinal');
    expect(nombreRonda(16)).toBe('Ronda de 32');
    fijarTextos(en);
    expect(nombreRonda(2)).toBe('Semi-final');
    expect(nombreRonda(1)).toBe('Final');
    expect(nombreRonda(16)).toBe('Round of 32');
  });
});
