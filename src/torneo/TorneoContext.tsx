/**
 * Estado global de la app + todas las acciones que lo modifican.
 *
 * La app guarda una BIBLIOTECA con varios torneos; uno de ellos está
 * "activo" (abierto). Casi todas las acciones trabajan sobre el activo.
 *
 * Cualquier pantalla o componente usa `useTorneo()` para leer el torneo
 * activo (`torneo`), la lista de torneos (`torneos`) y llamar acciones
 * (`agregarEquipo`, `generarFixture`, `crearTorneo`, ...).
 *
 * Cómo funciona:
 *  - `mutar(fn)` copia el torneo activo, deja que `fn` modifique la copia,
 *    la mete en la biblioteca, la publica a React y guarda todo.
 *  - Las acciones validan, avisan al usuario con `avisar()` y devuelven
 *    `true` si hicieron el cambio (útil para limpiar formularios).
 */
import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react';

import { cargarBiblioteca, guardarBiblioteca } from './almacenamiento';
import { crearLlave, propagar } from './eliminatoria';
import { roundRobin } from './fixture';
import { avanzarRey, colaActual, crearRey, FX_REY, ganaLocal, retrocederRey } from './rey';
import { leerRespaldo, torneoVacio } from './limpiar';
import { aplicarPartido, CAMPOS, crearEquipo, deshacerPartido, nombreDe, ordenados, ultimosResultados } from './tabla';
import type { Biblioteca, Cruce, Llave, Partido, Torneo, Vista } from './tipos';
import { gol, MAX_CLUB, MAX_NOMBRE, MAX_TITULO, mezclar, nuevoId } from './utilidades';
import { textos } from '@/idioma/actual';

/** Copia profunda: el estado es JSON puro, así que esto alcanza. */
const copiar = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** El torneo abierto dentro de la biblioteca. */
const torneoActivo = (b: Biblioteca): Torneo =>
  (b.torneos.find((g) => g.id === b.activo) ?? b.torneos[0]).torneo;

function useAcciones() {
  // Estado inicial: lo guardado en el dispositivo (se lee una sola vez)
  const [inicial] = useState(cargarBiblioteca);
  const [biblioteca, setBiblioteca] = useState<Biblioteca>(inicial.biblioteca);
  const torneo = torneoActivo(biblioteca);

  // Copias siempre actualizadas para validar sin esperar un render
  const biblio = useRef(biblioteca);
  const actual = useRef(torneo);

  // ---------- Mensajes cortos ("toast") ----------
  const [aviso, setAviso] = useState(inicial.error ?? '');
  const tAviso = useRef<ReturnType<typeof setTimeout>>(undefined);
  const avisar = useCallback((texto: string) => {
    setAviso(texto);
    clearTimeout(tAviso.current);
    // Más tiempo para mensajes largos (p. ej. errores): ~60 ms por letra, mínimo 2,5 s
    tAviso.current = setTimeout(() => setAviso(''), Math.max(2500, texto.length * 60));
  }, []);

  // Partido del fixture elegido a mano para jugarlo antes de tiempo.
  // No se guarda: al reabrir la app (o cambiar de torneo) vuelve el orden normal.
  const [elegido, setElegido] = useState<string | null>(null);

  // ---------- Núcleo: publicar + guardar ----------
  /** Reemplaza la biblioteca completa (estado de React + dispositivo). */
  const publicar = useCallback(
    (b: Biblioteca) => {
      biblio.current = b;
      actual.current = torneoActivo(b);
      setBiblioteca(b);
      if (!guardarBiblioteca(b)) {
        avisar(textos().avisos.noGuardo);
      }
    },
    [avisar],
  );

  /** Modifica el torneo activo. */
  const mutar = useCallback(
    (fn: (t: Torneo) => void) => {
      const copia = copiar(actual.current);
      fn(copia);
      const b = biblio.current;
      publicar({
        ...b,
        torneos: b.torneos.map((g) =>
          g.id === b.activo ? { ...g, torneo: copia, actualizado: Date.now() } : g,
        ),
      });
    },
    [publicar],
  );

  // ---------- Biblioteca: varios torneos ----------
  /** Crea un torneo vacío y lo abre. */
  const crearTorneo = (nombre: string) => {
    const titulo = nombre.trim().slice(0, MAX_TITULO) || textos().avisos.nuevoTorneo;
    const id = nuevoId();
    const b = biblio.current;
    publicar({
      activo: id,
      torneos: [...b.torneos, { id, torneo: torneoVacio(titulo), actualizado: Date.now() }],
    });
    setElegido(null);
    avisar(textos().avisos.creado(titulo));
  };

  /** Abre otro torneo guardado. */
  const abrirTorneo = (id: string) => {
    const b = biblio.current;
    if (b.activo === id || !b.torneos.some((g) => g.id === id)) return;
    publicar({ ...b, activo: id });
    setElegido(null);
  };

  /**
   * Cambia el nombre de cualquier torneo guardado (abierto o no).
   * Devuelve false si el nombre queda vacío. No cambia el orden de la lista.
   */
  const renombrarTorneo = (id: string, nombre: string): boolean => {
    const titulo = nombre.trim().slice(0, MAX_TITULO);
    if (!titulo) return avisar(textos().avisos.escribeNombre), false;
    const b = biblio.current;
    publicar({
      ...b,
      torneos: b.torneos.map((g) => (g.id === id ? { ...g, torneo: { ...g.torneo, titulo } } : g)),
    });
    avisar(textos().avisos.nombreActualizado);
    return true;
  };

  /** Borra un torneo. Si era el último, queda uno vacío en su lugar. */
  const eliminarTorneo = (id: string) => {
    const b = biblio.current;
    const quedan = b.torneos.filter((g) => g.id !== id);
    if (!quedan.length) {
      const nuevo = nuevoId();
      publicar({ activo: nuevo, torneos: [{ id: nuevo, torneo: torneoVacio(), actualizado: Date.now() }] });
    } else {
      // Si se borró el abierto, se abre el más reciente
      const activo =
        b.activo === id ? [...quedan].sort((x, y) => y.actualizado - x.actualizado)[0].id : b.activo;
      publicar({ activo, torneos: quedan });
    }
    setElegido(null);
    avisar(textos().avisos.torneoEliminado);
  };

  // ---------- Pantalla de inicio ----------
  /** true hasta que el usuario nombra su primer torneo (no hay nada guardado). */
  const [primeraVez, setPrimeraVez] = useState(!!inicial.primeraVez);
  /** La pantalla de inicio (crear / continuar) se muestra cada vez que se abre la app. */
  const [enInicio, setEnInicio] = useState(true);

  /**
   * Crea un torneo desde la pantalla de inicio. La primera vez solo le pone
   * nombre al torneo vacío inicial (así no queda uno de más); después crea
   * uno nuevo y lo abre.
   */
  const empezar = (nombre: string): boolean => {
    const titulo = nombre.trim().slice(0, MAX_TITULO);
    if (!titulo) return avisar(textos().avisos.escribeNombre), false;
    if (primeraVez) {
      mutar((t) => (t.titulo = titulo));
      setPrimeraVez(false);
      avisar(textos().avisos.creado(titulo));
    } else {
      crearTorneo(titulo);
    }
    setEnInicio(false);
    return true;
  };

  /** Sigue con el último torneo abierto. */
  const continuar = () => setEnInicio(false);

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
      avisar(textos().avisos.yaEsta);
      return false;
    }
    mutar((t) =>
      t.equipos.push(
        crearEquipo(nuevoId(), nombre.slice(0, MAX_NOMBRE), club.trim().slice(0, MAX_CLUB)),
      ),
    );
    return true;
  };

  /**
   * Cambia el nombre o el club de un jugador (pestaña Jugadores).
   * Las estadísticas NO se editan a mano: solo cambian al sumar o deshacer
   * partidos, así la tabla siempre refleja los resultados reales.
   */
  const editarEquipo = (id: string, campo: 'nombre' | 'club', valorCrudo: string): boolean => {
    const valor = valorCrudo.trim();
    if (campo === 'nombre') {
      if (!valor) return avisar(textos().avisos.nombreVacio), false;
      const repetido = actual.current.equipos.some(
        (e) => e.id !== id && e.nombre.toLowerCase() === valor.toLowerCase(),
      );
      if (repetido) return avisar(textos().avisos.repetido), false;
    }
    mutar((t) => {
      const e = t.equipos.find((x) => x.id === id);
      if (!e) return;
      if (campo === 'nombre') e.nombre = valor.slice(0, MAX_NOMBRE);
      else e.club = valor.slice(0, MAX_CLUB);
    });
    avisar(textos().avisos.jugadorActualizado);
    return true;
  };

  /**
   * Quita a un jugador del torneo. Los partidos que ya jugó siguen sumados
   * en la tabla de sus rivales y en el historial (con el nombre que tenía).
   */
  const eliminarEquipo = (id: string) => {
    const nombre = actual.current.equipos.find((x) => x.id === id)?.nombre;
    mutar((t) => (t.equipos = t.equipos.filter((x) => x.id !== id)));
    if (nombre) avisar(textos().avisos.eliminado(nombre));
  };

  // ---------- Partidos anotados a mano ----------
  const agregarPartido = (local: string, visita: string, gl: number, gv: number): boolean => {
    if (!local || !visita) return avisar(textos().avisos.eligeDos), false;
    if (local === visita) return avisar(textos().avisos.contraSiMismo), false;
    if (Number.isNaN(gl) || Number.isNaN(gv)) return avisar(textos().avisos.revisaMarcador), false;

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
    avisar(textos().avisos.sumado(`${m.nl} ${gl} - ${gv} ${m.nv}`));
    return true;
  };

  const quitarPartido = (partidoId: string) => {
    mutar((t) => {
      const m = t.partidos.find((x) => x.id === partidoId);
      if (m) deshacerPartido(t, m);
    });
    avisar(textos().avisos.partidoDeshecho);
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
      t.rey = null;
    });
    setElegido(null);
    avisar(textos().avisos.fixtureListo);
  };

  /** Anota el resultado de un partido del fixture y lo suma a la tabla. */
  const guardarResultadoFixture = (fixtureId: string, gl: number, gv: number): boolean => {
    if (Number.isNaN(gl) || Number.isNaN(gv)) return avisar(textos().avisos.revisaMarcador), false;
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
    avisar(textos().avisos.resultadoDeshecho);
  };

  // ---------- El que gana sigue ----------
  /**
   * Empieza el modo "el que gana sigue" con los jugadores en orden aleatorio.
   * Reemplaza al fixture (son formatos distintos de la misma pestaña).
   * @param desdeCero si es true, la tabla vuelve a 0 y se borran los partidos
   */
  const iniciarRey = (desdeCero: boolean) => {
    mutar((t) => {
      if (desdeCero) {
        t.partidos = [];
        t.equipos.forEach((e) => CAMPOS.forEach((c) => (e[c] = 0)));
      } else {
        // Los partidos ya jugados quedan, pero sueltos
        t.partidos.forEach((m) => (m.fx = ''));
      }
      t.fixture = null;
      t.rey = crearRey(mezclar(t.equipos).map((e) => e.id));
    });
    setElegido(null);
    avisar(textos().avisos.aJugar);
  };

  /**
   * Anota el partido en cancha (el que está vs el que entra) y avanza la cola.
   * Si empatan, `penL` / `penV` (penales) definen quién se queda.
   */
  const guardarResultadoRey = (gl: number, gv: number, penL?: number, penV?: number): boolean => {
    if (Number.isNaN(gl) || Number.isNaN(gv)) return avisar(textos().avisos.revisaMarcador), false;
    const empate = gl === gv;
    if (empate) {
      if (penL == null || penV == null || Number.isNaN(penL) || Number.isNaN(penV)) {
        return avisar(textos().avisos.anotaPenales), false;
      }
      if (penL === penV) return avisar(textos().avisos.penalesEmpatados), false;
    }
    const t0 = actual.current;
    const [enCancha, retador] = colaActual(t0);
    if (!t0.rey || !enCancha || !retador) return false;

    const m: Partido = {
      id: nuevoId(),
      local: enCancha,
      visita: retador,
      gl,
      gv,
      nl: nombreDe(t0, enCancha),
      nv: nombreDe(t0, retador),
      fx: FX_REY,
      ...(empate ? { penL, penV } : null),
    };
    mutar((t) => {
      aplicarPartido(t, m, 1);
      t.partidos.push(m);
      avanzarRey(t, m);
    });
    const sigue = ganaLocal(m) ? m.nl : m.nv;
    const penales = empate ? textos().avisos.pen(penL!, penV!) : '';
    avisar(textos().avisos.sigue(`${m.nl} ${gl} - ${gv} ${m.nv}${penales}`, sigue));
    return true;
  };

  /** Deshace el último partido de "el que gana sigue" (tabla y cola). */
  const deshacerUltimoRey = () => {
    const pid = actual.current.rey?.pasos.at(-1)?.pid;
    if (!pid) return;
    mutar((t) => {
      const m = t.partidos.find((x) => x.id === pid);
      if (m) deshacerPartido(t, m);
      retrocederRey(t, pid);
    });
    avisar(textos().avisos.ultimoDeshecho);
  };

  // ---------- Eliminatoria ----------
  const generarLlave = (size: Llave['size'], modo: 'tabla' | 'azar') => {
    const nombres = ordenados(actual.current.equipos).map((e) => e.nombre);
    if (nombres.length < size) return avisar(textos().avisos.insuficientes);
    mutar((t) => (t.llave = crearLlave(nombres, size, modo)));
    avisar(textos().avisos.llaves);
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

  /**
   * Importa un respaldo como torneo(s) NUEVO(s) (no pisa el que está abierto).
   * La lectura es tolerante (ver `leerRespaldo`); si falla, el aviso dice por qué.
   * Nunca lanza: devuelve null si importó, o el mensaje de error (para que
   * una pantalla que tape el aviso, como un Modal, pueda mostrarlo).
   */
  const importarJSON = (texto: string): string | null => {
    let error: string | null = null;
    try {
      const lectura = leerRespaldo(texto);
      if (!lectura.ok) {
        error = {
          vacio: textos().avisos.vacio,
          'no-json': textos().avisos.noJson,
          'no-respaldo': textos().avisos.noRespaldo,
        }[lectura.motivo];
      } else {
        const ahora = Date.now();
        const nuevos = lectura.torneos.map((torneo, i) => ({
          id: nuevoId(),
          torneo,
          actualizado: ahora + i,
        }));
        const b = biblio.current;
        // Se abre el último importado
        publicar({ activo: nuevos[nuevos.length - 1].id, torneos: [...b.torneos, ...nuevos] });
        setElegido(null);
        avisar(
          nuevos.length === 1
            ? textos().avisos.importado(nuevos[0].torneo.titulo)
            : textos().avisos.importados(nuevos.length),
        );
        return null;
      }
    } catch (e) {
      console.warn('[Importar respaldo] Error al importar:', e);
      error = textos().avisos.noImporto(e instanceof Error ? e.message : String(e));
    }
    avisar(error);
    return error;
  };

  /** Vacía el torneo abierto (jugadores, partidos, fixture y llaves). */
  const borrarTodo = () => {
    mutar((t) => Object.assign(t, torneoVacio(t.titulo), { vista: t.vista }));
    setElegido(null);
  };

  // Lista para la pantalla "Mis torneos": el más reciente primero
  const torneos = useMemo(
    () =>
      [...biblioteca.torneos]
        .sort((a, b) => b.actualizado - a.actualizado)
        .map((g) => ({
          id: g.id,
          titulo: g.torneo.titulo,
          jugadores: g.torneo.equipos.length,
          partidos: g.torneo.partidos.length,
          actualizado: g.actualizado,
          activo: g.id === biblioteca.activo,
        })),
    [biblioteca],
  );

  return {
    torneo,
    torneos,
    primeraVez,
    enInicio,
    empezar,
    continuar,
    crearTorneo,
    abrirTorneo,
    renombrarTorneo,
    eliminarTorneo,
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
    iniciarRey,
    guardarResultadoRey,
    deshacerUltimoRey,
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

/** Últimos 5 resultados de cada equipo en la tabla (memorizado). */
export function useUltimosResultados() {
  const { torneo } = useTorneo();
  return useMemo(() => ultimosResultados(torneo.partidos), [torneo.partidos]);
}

/** Equipos ordenados por posición (memorizado). */
export function useTablaOrdenada() {
  const { torneo } = useTorneo();
  return useMemo(() => ordenados(torneo.equipos), [torneo.equipos]);
}
