/**
 * Pestaña JUGADORES: agregar jugadores y editar sus datos (nombre y club)
 * o eliminarlos. Es el único lugar donde se modifican; la tabla de
 * posiciones solo muestra resultados.
 */
import { PantallaTorneo } from '@/components/comunes/PantallaTorneo';
import { ListaJugadores } from '@/components/jugadores/ListaJugadores';

export default function JugadoresScreen() {
  return (
    <PantallaTorneo seccion="jug">
      <ListaJugadores />
    </PantallaTorneo>
  );
}
