/**
 * Pestaña ELIMINATORIA: arma las llaves con los mejores de la tabla y
 * avanza a los ganadores hasta el campeón.
 */
import { PantallaTorneo } from '@/components/comunes/PantallaTorneo';
import { ControlesLlave } from '@/components/eliminatoria/ControlesLlave';
import { LlaveEliminatoria } from '@/components/eliminatoria/LlaveEliminatoria';

export default function EliminatoriaScreen() {
  return (
    <PantallaTorneo seccion="copa">
      <ControlesLlave />
      <LlaveEliminatoria />
    </PantallaTorneo>
  );
}
