/**
 * Estado global del torneo + todas las acciones que lo modifican.
 *
 * Cualquier pantalla o componente usa `useTorneo()` para leer el estado
 * (`torneo`) y llamar acciones (`agregarEquipo`, `generarFixture`, ...).
 *
 * Cómo funciona:
 *  - `mutar(fn)` copia el estado, deja que `fn` modifique la copia,
 *    la publica a React y la guarda en el dispositivo.
 *  - Las acciones validan, avisan al usuario con `avisar()` y devuelven
 *    `true` si hicieron el cambio (útil para limpiar formularios).
 */
import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react';

import { cargarTorneo, guardarTorneo } from './almacenamiento';
import { crearLlave, propagar } from './eliminatoria';
import { roundRobin } from './fixture';
import { esRespaldo, limpiarTorneo, torneoVacio } from './limpiar';
import { aplicarPartido, CAMPOS, crearEquipo, deshacerPartido, nombreDe, ordenados } from './tabla';
import type { Campo, Cruce, Llave, Partido, Torneo, Vista } from './tipos';
import { gol, MAX_CLUB, MAX_NOMBRE, MAX_TITULO, mezclar, nuevoId } from './utilidades';

/** Copia profunda: el estado es JSON puro, así que esto alcanza. */
const copiar = (t: Torneo): Torneo => JSON.parse(JSON.stringify(t));

function useAcciones() {
  // Estado inicial: lo guardado en el dispositivo (se lee una sola vez)
  const [inicial] = useState(cargarTorneo);
  const [torneo, setTorneo] = useState<Torneo>(inicial.torneo);
  // Copia siempre actualizada para validar sin esperar un render
  const actual = useRef(torneo);

  // ---------- Mensajes cortos ("toast") ----------
  const [aviso, setAviso] = useState(inicial.error ?? '');
  const tAviso = useRef<ReturnType<typeof setTimeout>>(undefined);
  const avisar = useCallback((texto: string) => {
    setAviso(texto);
    clearTimeout(tAviso.current);
    tAviso.current = setTimeout(() => setAviso(''), 2500);
  }, []);

  // ---------- Núcleo: modificar + guardar ----------
  const mutar = useCallback(
    (fn: (t: Torneo) => void) => {
      const copia = copiar(actual.current);
      fn(copia);
      actual.current = copia;
      setTorneo(copia);
      if (!guardarTorneo(copia)) {
        avisar('No se pudo guardar (almacenamiento lleno o bloqueado). Exporta un respaldo.');
      }
    },
    [avisar],
  );

  // Partido del fixture elegido a mano para jugarlo antes de tiempo.
  // No se guarda: al reabrir la app vuelve el orden normal.
  const [elegido, setElegido] = useState<string | null>(null);

  // ---------- Encabezado ----------
  const cambiarTitulo = (titulo: string) => mutar((t) => (t.titulo = titulo.slice(0, MAX_TITULO)));

  const cambiarVista = (vista: Vista) => {
    if (actual.current.vista !== vista) mutar((t) => (t.vista = vista));
  };

  // ---------- Equipos ----------
  const agregarEquipo = (nombreCrudo: string, club: string): boolean => {
    const nombre = nombreCrudo.trim();
    if (!nombre) return false;
    const repetido = actual.current.equipos.some(
      (e) => e.nombre.toLowerCase() === nombre.toLowerCase(),
    );
    if (repetido) {
      avisar('Ese equipo ya está en la tabla.');
      return false;
    }
    mutar((t) =>
      t.equipos.push(
        crearEquipo(nuevoId(), nombre.slice(0, MAX_NOMBRE), club.trim().slice(0, MAX_CLUB)),
      ),
    );
    return true;
  };

  /** Cambia nombre, club o cualquier estadística escrita a mano en la tabla. */
  const editarEquipo = (id: string, campo: Campo | 'nombre' | 'club', valor: string | number) =>
    mutar((t) => {
      const e = t.equipos.find((x) => x.id === id);
      if (!e) return;
      if (campo === 'nombre') e.nombre = String(valor).slice(0, MAX_NOMBRE);
      else if (campo === 'club') e.club = String(valor).slice(0, MAX_CLUB);
      else e[campo] = Number(valor);
    });

  const eliminarEquipo = (id: string) =>
    mutar((t) => (t.equipos = t.equipos.filter((x) => x.id !== id)));

  // ---------- Partidos anotados a mano ----------
  const agregarPartido = (local: string, visita: string, gl: number, gv: number): boolean => {
    if (!local || !visita) return avisar('Elige los dos equipos.'), false;
    if (local === visita) return avisar('Un equipo no puede jugar contra sí mismo.'), false;
    if (Number.isNaN(gl) || Number.isNaN(gv)) return avisar('Revisa el marcador.'), false;

    const t0 = actual.current;
    const m: Partido = {
      id: nuevoId(),
      local,
      visita,
      gl,
      gv,
      nl: nombreDe(t0, local),
      nv: nombreDe(t0, visita),
      fx: '',
    };
    mutar((t) => {
      aplicarPartido(t, m, 1);
      t.partidos.push(m);
    });
    avisar(`Sumado: ${m.nl} ${gl} - ${gv} ${m.nv} ✓`);
    return true;
  };

  const quitarPartido = (partidoId: string) => {
    mutar((t) => {
      const m = t.partidos.find((x) => x.id === partidoId);
      if (m) deshacerPartido(t, m);
    });
    avisar('Partido deshecho ✓');
  };

  // ---------- Fixture ----------
  /**
   * Genera un fixture nuevo con los equipos en orden aleatorio.
   * @param desdeCero si es true, la tabla vuelve a 0 y se borran los partidos
   */
  const generarFixture = (vuelta: boolean, desdeCero: boolean) => {
    mutar((t) => {
      const ids = mezclar(t.equipos).map((e) => e.id);
      if (desdeCero) {
        t.partidos = [];
        t.equipos.forEach((e) => CAMPOS.forEach((c) => (e[c] = 0)));
      } else {
        // Los partidos ya jugados quedan, pero sueltos (sin fixture)
        t.partidos.forEach((m) => (m.fx = ''));
      }
      t.fixture = { vuelta, jornadas: roundRobin(ids, vuelta) };
    });
    setElegido(null);
    avisar('Fixture listo ✓');
  };

  /** Anota el resultado de un partido del fixture y lo suma a la tabla. */
  const guardarResultadoFixture = (fixtureId: string, gl: number, gv: number): boolean => {
    if (Number.isNaN(gl) || Number.isNaN(gv)) return avisar('Revisa el marcador.'), false;
    const t0 = actual.current;
    const f = t0.fixture?.jornadas.flat().find((x) => x.id === fixtureId);
    if (!f || f.pid) return false;

    const m: Partido = {
      id: nuevoId(),
      local: f.local,
      visita: f.visita,
      gl,
      gv,
      nl: nombreDe(t0, f.local),
      nv: nombreDe(t0, f.visita),
      fx: f.id,
    };
    mutar((t) => {
      aplicarPartido(t, m, 1);
      t.partidos.push(m);
      const enCopia = t.fixture!.jornadas.flat().find((x) => x.id === fixtureId)!;
      enCopia.pid = m.id;
    });
    setElegido(null);
    avisar(`${m.nl} ${gl} - ${gv} ${m.nv} ✓`);
    return true;
  };

  const deshacerResultadoFixture = (fixtureId: string) => {
    mutar((t) => {
      const f = t.fixture?.jornadas.flat().find((x) => x.id === fixtureId);
      if (!f) return;
      const m = t.partidos.find((x) => x.id === f.pid);
      if (m) deshacerPartido(t, m);
      else f.pid = '';
    });
    avisar('Resultado deshecho ✓');
  };

  // ---------- Eliminatoria ----------
  const generarLlave = (size: Llave['size'], modo: 'tabla' | 'azar') => {
    const nombres = ordenados(actual.current.equipos).map((e) => e.nombre);
    if (nombres.length < size) return avisar('No hay equipos suficientes para ese formato.');
    mutar((t) => (t.llave = crearLlave(nombres, size, modo)));
    avisar('Llaves generadas ✓');
  };

  /** Escribe goles o penales en un cruce y recalcula quién avanza. */
  const editarCruce = (
    ronda: number,
    indice: number,
    campo: keyof Pick<Cruce, 'ga' | 'gb' | 'pa' | 'pb'>,
    valor: string,
  ) =>
    mutar((t) => {
      const m = t.llave?.rounds[ronda]?.[indice];
      if (!m || !t.llave) return;
      m[campo] = gol(valor);
      propagar(t.llave);
    });

  // ---------- Respaldo ----------
  const exportarJSON = () => JSON.stringify(actual.current, null, 2);

  const importarJSON = (texto: string): boolean => {
    try {
      const d = JSON.parse(texto);
      if (!esRespaldo(d)) throw new Error('formato');
      mutar((t) => Object.assign(t, limpiarTorneo(d)));
      setElegido(null);
      avisar('Respaldo importado ✓');
      return true;
    } catch {
      avisar('Ese texto no es un respaldo válido.');
      return false;
    }
  };

  const borrarTodo = () => {
    mutar((t) => Object.assign(t, torneoVacio(), { titulo: t.titulo, vista: t.vista }));
    setElegido(null);
  };

  return {
    torneo,
    aviso,
    avisar,
    elegido,
    elegirPartido: setElegido,
    cambiarTitulo,
    cambiarVista,
    agregarEquipo,
    editarEquipo,
    eliminarEquipo,
    agregarPartido,
    quitarPartido,
    generarFixture,
    guardarResultadoFixture,
    deshacerResultadoFixture,
    generarLlave,
    editarCruce,
    exportarJSON,
    importarJSON,
    borrarTodo,
  };
}

type ValorTorneo = ReturnType<typeof useAcciones>;

const TorneoContext = createContext<ValorTorneo | null>(null);

/** Envuelve la app (ver `src/app/_layout.tsx`). */
export function TorneoProvider({ children }: { children: ReactNode }) {
  const valor = useAcciones();
  return <TorneoContext value={valor}>{children}</TorneoContext>;
}

/** Acceso al torneo desde cualquier componente. */
export function useTorneo(): ValorTorneo {
  const v = use(TorneoContext);
  if (!v) throw new Error('useTorneo debe usarse dentro de <TorneoProvider>');
  return v;
}

/** Equipos ordenados por posición (memorizado). */
export function useTablaOrdenada() {
  const { torneo } = useTorneo();
  return useMemo(() => ordenados(torneo.equipos), [torneo.equipos]);
}
