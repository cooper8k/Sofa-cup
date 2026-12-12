/**
 * Validación de datos que vienen "de afuera" (lo guardado en el dispositivo
 * o un respaldo importado). Cualquier cosa rara se descarta o se corrige,
 * así la app nunca se rompe por un JSON mal formado.
 */
import { CAMPOS } from './tabla';
import type { Biblioteca, Equipo, Fixture, Llave, ReyDeCancha, Torneo } from './tipos';
import {
  enteroSeguro,
  gol,
  MAX_CLUB,
  MAX_NOMBRE,
  MAX_TITULO,
  nuevoId,
  TITULO_POR_DEFECTO,
} from './utilidades';

// Los datos de entrada no tienen tipo conocido.
type Cualquiera = any;

/** Torneo nuevo, sin jugadores. */
export const torneoVacio = (titulo = TITULO_POR_DEFECTO): Torneo => ({
  titulo,
  equipos: [],
  partidos: [],
  llave: null,
  fixture: null,
  rey: null,
  vista: 'liga',
});

/** Biblioteca con un solo torneo (app recién instalada o recién migrada). */
export function bibliotecaNueva(torneo: Torneo = torneoVacio()): Biblioteca {
  const id = nuevoId();
  return { activo: id, torneos: [{ id, torneo, actualizado: Date.now() }] };
}

/**
 * Valida una biblioteca guardada. Descarta los torneos dañados y, si el
 * torneo activo ya no existe, abre el primero. Devuelve null si no queda
 * ningún torneo válido.
 */
export function limpiarBiblioteca(d: Cualquiera): Biblioteca | null {
  if (!d || !Array.isArray(d.torneos)) return null;
  const torneos = (d.torneos as Cualquiera[])
    .filter((g) => g && esRespaldo(g.torneo))
    .map((g) => ({
      id: String(g.id || nuevoId()),
      torneo: limpiarTorneo(g.torneo),
      actualizado: Number(g.actualizado) || 0,
    }));
  if (!torneos.length) return null;
  const activo = torneos.some((g) => g.id === d.activo) ? String(d.activo) : torneos[0].id;
  return { activo, torneos };
}

/** ¿Parece un respaldo válido? (mínimo: tiene la lista de equipos) */
export const esRespaldo = (d: unknown): boolean =>
  !!d && typeof d === 'object' && Array.isArray((d as Cualquiera).equipos);

/**
 * Cambia las comillas curvas (“ ”) por rectas (") SOLO donde JSON espera
 * sus propias comillas: justo después de { [ , : o justo antes de : , } ].
 * Así un nombre como Pedro “El Toro” conserva sus comillas.
 */
function repararComillas(texto: string): string {
  const curvas = '[\\u201C\\u201D\\u201E\\u201F\\u2033]';
  return texto
    .replace(new RegExp(`([{\\[,:]\\s*)${curvas}`, 'g'), '$1"')
    .replace(new RegExp(`${curvas}(\\s*[:,}\\]])`, 'g'), '"$1');
}

/** Resultado de leer un respaldo escrito o pegado por el usuario. */
export type LecturaRespaldo =
  | { ok: true; torneos: Torneo[] }
  | { ok: false; motivo: 'vacio' | 'no-json' | 'no-respaldo' };

/**
 * Lee el texto de un respaldo de forma tolerante. Acepta:
 *  - el archivo exportado tal cual;
 *  - texto con basura alrededor (p. ej. reenviado por WhatsApp o correo,
 *    o entre ```json ... ```): se toma desde la primera "{" hasta la última "}";
 *  - el carácter invisible BOM que algunos editores agregan al inicio;
 *  - comillas "curvas" (“ ” ‘ ’) que ponen algunos teclados y apps de notas;
 *  - una biblioteca completa (varios torneos), además de un torneo suelto.
 */
export function leerRespaldo(texto: string): LecturaRespaldo {
  const limpio = texto.replace(/^﻿/, '').trim();
  if (!limpio) return { ok: false, motivo: 'vacio' };

  // Candidatos a probar, de más fiel a más "reparado"
  const desde = limpio.indexOf('{');
  const hasta = limpio.lastIndexOf('}');
  const recorte = desde >= 0 && hasta > desde ? limpio.slice(desde, hasta + 1) : limpio;
  const candidatos = [limpio, recorte, repararComillas(recorte)];

  let datos: Cualquiera = undefined;
  for (const c of candidatos) {
    try {
      datos = JSON.parse(c);
      break;
    } catch {
      // probar el siguiente
    }
  }
  if (datos === undefined) return { ok: false, motivo: 'no-json' };

  // Un torneo suelto (lo que genera "Exportar respaldo")
  if (esRespaldo(datos)) return { ok: true, torneos: [limpiarTorneo(datos)] };

  // Una biblioteca completa (varios torneos)
  const biblioteca = limpiarBiblioteca(datos);
  if (biblioteca) return { ok: true, torneos: biblioteca.torneos.map((g) => g.torneo) };

  return { ok: false, motivo: 'no-respaldo' };
}

/** Convierte un objeto cualquiera en un `Torneo` válido. */
export function limpiarTorneo(d: Cualquiera): Torneo {
  const texto = (v: unknown, max: number) => String(v ?? '').slice(0, max);

  const equipos: Equipo[] = (d.equipos as Cualquiera[])
    .filter((e) => e && typeof e.nombre === 'string')
    .map((e) => {
      const o = {
        id: String(e.id || nuevoId()),
        nombre: e.nombre.slice(0, MAX_NOMBRE),
        club: typeof e.club === 'string' ? e.club.slice(0, MAX_CLUB) : '',
      } as Equipo;
      CAMPOS.forEach((c) => (o[c] = enteroSeguro(e[c])));
      return o;
    });

  const partidos = (Array.isArray(d.partidos) ? d.partidos : [])
    .filter((m: Cualquiera) => m && m.local && m.visita)
    .map((m: Cualquiera) => ({
      id: String(m.id || nuevoId()),
      local: String(m.local),
      visita: String(m.visita),
      gl: enteroSeguro(m.gl),
      gv: enteroSeguro(m.gv),
      nl: texto(m.nl, MAX_NOMBRE),
      nv: texto(m.nv, MAX_NOMBRE),
      fx: m.fx ? String(m.fx) : '',
      // Penales (solo si empataron en "el que gana sigue")
      ...(m.penL != null && m.penV != null ? { penL: enteroSeguro(m.penL), penV: enteroSeguro(m.penV) } : null),
    }));

  return {
    titulo: String(d.titulo || TITULO_POR_DEFECTO).slice(0, MAX_TITULO),
    equipos,
    partidos,
    llave: limpiarLlave(d.llave),
    fixture: limpiarFixture(d.fixture),
    rey: limpiarRey(d.rey),
    vista: ['fix', 'copa', 'stats', 'jug'].includes(d.vista) ? d.vista : 'liga',
  };
}

function limpiarLlave(l: Cualquiera): Llave | null {
  if (!l || ![2, 4, 8, 16].includes(l.size) || !Array.isArray(l.rounds)) return null;
  const t = (v: unknown) => (typeof v === 'string' ? v.slice(0, MAX_NOMBRE) : '');
  return {
    size: l.size,
    rounds: l.rounds.map((r: Cualquiera) =>
      (Array.isArray(r) ? r : []).map((m: Cualquiera) => ({
        a: t(m?.a),
        b: t(m?.b),
        ga: gol(m?.ga),
        gb: gol(m?.gb),
        pa: gol(m?.pa),
        pb: gol(m?.pb),
      })),
    ),
  };
}

function limpiarFixture(f: Cualquiera): Fixture | null {
  if (!f || !Array.isArray(f.jornadas)) return null;
  return {
    vuelta: !!f.vuelta,
    jornadas: f.jornadas.map((j: Cualquiera) =>
      (Array.isArray(j) ? j : [])
        .filter((m: Cualquiera) => m && m.local && m.visita)
        .map((m: Cualquiera) => ({
          id: String(m.id || nuevoId()),
          local: String(m.local),
          visita: String(m.visita),
          pid: m.pid ? String(m.pid) : '',
        })),
    ),
  };
}

function limpiarRey(r: Cualquiera): ReyDeCancha | null {
  if (!r || !Array.isArray(r.cola)) return null;
  const ids = (v: Cualquiera): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
  const record = (x: Cualquiera): ReyDeCancha['record'] =>
    x && typeof x.id === 'string'
      ? { id: x.id, nombre: String(x.nombre ?? '').slice(0, MAX_NOMBRE), n: enteroSeguro(x.n) }
      : null;
  return {
    cola: ids(r.cola),
    racha: enteroSeguro(r.racha),
    record: record(r.record),
    pasos: (Array.isArray(r.pasos) ? r.pasos : [])
      .filter((p: Cualquiera) => p && typeof p.pid === 'string')
      .map((p: Cualquiera) => ({
        pid: p.pid,
        cola: ids(p.cola),
        racha: enteroSeguro(p.racha),
        record: record(p.record),
      })),
  };
}
