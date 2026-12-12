/**
 * Pestaña ESTADÍSTICAS: ranking de jugadores, ficha de un jugador y
 * cara a cara entre dos, con todos los partidos registrados.
 */
import { PantallaTorneo } from '@/components/comunes/PantallaTorneo';
import { Estadisticas } from '@/components/estadisticas/Estadisticas';

export default function EstadisticasScreen() {
  return (
    <PantallaTorneo seccion="stats">
      <Estadisticas />
    </PantallaTorneo>
  );
}
