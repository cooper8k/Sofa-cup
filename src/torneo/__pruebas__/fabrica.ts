/**
 * Ayudas para las pruebas: arman torneos y juegan partidos igual que lo
 * hace la app (TorneoContext), pero sin React.
 */
import { avanzarRey, colaActual, FX_REY } from '../rey';
import { aplicarPartido, crearEquipo, nombreDe } from '../tabla';
import { torneoVacio } from '../limpiar';
import type { Partido, Torneo } from '../tipos';

let contador = 0;
const id = () => `p${++contador}`;

/** Torneo con un jugador por nombre; el id de cada uno es su nombre en minúsculas. */
export function torneoCon(...nombres: string[]): Torneo {
  const t = torneoVacio('Prueba');
  t.equipos = nombres.map((n) => crearEquipo(n.toLowerCase(), n, ''));
  return t;
}

/** Anota un partido suelto (como "Nuevo partido" en la Liga). */
export function jugar(
  t: Torneo,
  local: string,
  visita: string,
  gl: number,
  gv: number,
  extra: Partial<Partido> = {},
): Partido {
  const m: Partido = {
    id: id(),
    local,
    visita,
    gl,
    gv,
    nl: nombreDe(t, local),
    nv: nombreDe(t, visita),
    fx: '',
    ...extra,
  };
  aplicarPartido(t, m, 1);
  t.partidos.push(m);
  return m;
}

/** Juega el partido en cancha de "el que gana sigue" (como guardarResultadoRey). */
export function jugarRey(t: Torneo, gl: number, gv: number, penales?: [number, number]): Partido {
  const [enCancha, retador] = colaActual(t);
  const m = jugar(t, enCancha, retador, gl, gv, {
    fx: FX_REY,
    ...(penales ? { penL: penales[0], penV: penales[1] } : null),
  });
  avanzarRey(t, m);
  return m;
}

/** Equipo por id (falla la prueba si no existe). */
export function equipo(t: Torneo, eid: string) {
  const e = t.equipos.find((x) => x.id === eid);
  if (!e) throw new Error(`No existe el equipo ${eid}`);
  return e;
}
