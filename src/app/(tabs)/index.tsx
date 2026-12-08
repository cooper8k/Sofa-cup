/**
 * Pestaña LIGA: tabla de posiciones + formulario para sumar partidos.
 */
import { Leyenda, TablaPosiciones } from '@/components/liga/TablaPosiciones';
import { NuevoPartido } from '@/components/liga/NuevoPartido';
import { PantallaTorneo } from '@/components/comunes/PantallaTorneo';

export default function LigaScreen() {
  return (
    <PantallaTorneo seccion="liga">
      <TablaPosiciones />
      <Leyenda />
      <NuevoPartido />
    </PantallaTorneo>
  );
}
