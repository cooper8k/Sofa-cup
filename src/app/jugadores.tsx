/**
 * Pantalla JUGADORES (se abre desde el menú flotante): agregar jugadores y editar sus datos (nombre y club)
 * o eliminarlos. Es el único lugar donde se modifican; la tabla de
 * posiciones solo muestra resultados.
 */
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { PantallaTorneo } from '@/components/comunes/PantallaTorneo';
import { ListaJugadores } from '@/components/jugadores/ListaJugadores';
import { useTorneo } from '@/torneo/TorneoContext';

export default function JugadoresScreen() {
  const { cambiarVista } = useTorneo();
  // Recordarla como última vista (al volver, la pestaña la sobrescribe)
  useFocusEffect(useCallback(() => cambiarVista('jug'), [cambiarVista]));

  return (
    <PantallaTorneo seccion="jug">
      <ListaJugadores />
    </PantallaTorneo>
  );
}
