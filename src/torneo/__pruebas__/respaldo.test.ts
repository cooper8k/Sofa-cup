/** Lectura tolerante de respaldos y limpieza de datos guardados. */
import { leerRespaldo, limpiarTorneo } from '../limpiar';

const RESPALDO = JSON.stringify({
  titulo: 'Copa Sofá',
  equipos: [
    { id: 'a', nombre: 'Ana', club: 'Real', pj: 1, pg: 1, pe: 0, pp: 0, gf: 2, gc: 1, pts: 3 },
    { id: 'b', nombre: 'Beto', club: '', pj: 1, pg: 0, pe: 0, pp: 1, gf: 1, gc: 2, pts: 0 },
  ],
  partidos: [{ id: 'm1', local: 'a', visita: 'b', gl: 2, gv: 1, nl: 'Ana', nv: 'Beto', fx: '' }],
  llave: null,
  fixture: null,
  vista: 'stats',
});

describe('leerRespaldo', () => {
  test('lee el archivo exportado tal cual', () => {
    const r = leerRespaldo(RESPALDO);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.torneos).toHaveLength(1);
    expect(r.torneos[0]).toMatchObject({ titulo: 'Copa Sofá', vista: 'stats', rey: null });
    expect(r.torneos[0].equipos).toHaveLength(2);
  });

  test('tolera el BOM, texto alrededor (WhatsApp) y bloques ```json', () => {
    for (const texto of ['﻿' + RESPALDO, `Mira el respaldo:\n${RESPALDO}\nsaludos`, '```json\n' + RESPALDO + '\n```']) {
      expect(leerRespaldo(texto).ok).toBe(true);
    }
  });

  test('repara comillas curvas de JSON, pero respeta las de los nombres', () => {
    const texto = '{“titulo”: “Copa”, “equipos”: [{“nombre”: “Pedro “El Toro””}]}';
    const r = leerRespaldo(texto);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.torneos[0].equipos[0].nombre).toBe('Pedro “El Toro”');
  });

  test('lee una biblioteca completa con varios torneos', () => {
    const t = JSON.parse(RESPALDO);
    const biblioteca = { activo: 'x', torneos: [{ id: 'x', torneo: t }, { id: 'y', torneo: { ...t, titulo: 'Otra' } }] };
    const r = leerRespaldo(JSON.stringify(biblioteca));
    expect(r.ok && r.torneos.map((x) => x.titulo)).toEqual(['Copa Sofá', 'Otra']);
  });

  test.each([
    ['', 'vacio'],
    ['   ', 'vacio'],
    ['esto no es json', 'no-json'],
    ['{"hola": 1}', 'no-respaldo'],
  ])('%j → error %s', (texto, motivo) => {
    expect(leerRespaldo(texto)).toEqual({ ok: false, motivo });
  });
});

describe('limpiarTorneo', () => {
  test('corrige números raros, descarta basura y vuelve a "liga" si la vista no existe', () => {
    const t = limpiarTorneo({
      titulo: '',
      equipos: [{ nombre: 'Ana', pts: -5, gf: 'abc', pj: 3.7 }, { sin: 'nombre' }, null],
      partidos: [{ local: 'a' }, null],
      vista: 'cualquiera',
    });
    expect(t.equipos).toHaveLength(1);
    expect(t.equipos[0]).toMatchObject({ nombre: 'Ana', pts: 0, gf: 0, pj: 3, club: '' });
    expect(t.equipos[0].id).toBeTruthy();
    expect(t.partidos).toHaveLength(0);
    expect(t.vista).toBe('liga');
    expect(t.titulo).toBeTruthy();
  });

  test('conserva los penales de "el que gana sigue" y la partida en curso', () => {
    const t = limpiarTorneo({
      equipos: [{ id: 'a', nombre: 'Ana' }, { id: 'b', nombre: 'Beto' }],
      partidos: [{ id: 'm', local: 'a', visita: 'b', gl: 1, gv: 1, fx: 'rey', penL: 4, penV: 3 }],
      rey: {
        cola: ['b', 'a', 7],
        empate: 'sigue', // regla vieja: se ignora
        racha: 1,
        record: { id: 'b', nombre: 'Beto', n: 1 },
        pasos: [{ pid: 'm', cola: ['a', 'b'], racha: 0, record: null }, { nada: true }],
      },
    });
    expect(t.partidos[0]).toMatchObject({ fx: 'rey', penL: 4, penV: 3 });
    expect(t.rey).toEqual({
      cola: ['b', 'a'],
      racha: 1,
      record: { id: 'b', nombre: 'Beto', n: 1 },
      pasos: [{ pid: 'm', cola: ['a', 'b'], racha: 0, record: null }],
    });
  });

  test('un partido sin penales no inventa penales', () => {
    const t = limpiarTorneo({
      equipos: [{ id: 'a', nombre: 'Ana' }],
      partidos: [{ id: 'm', local: 'a', visita: 'b', gl: 2, gv: 0 }],
    });
    expect(t.partidos[0]).not.toHaveProperty('penL');
  });
});
