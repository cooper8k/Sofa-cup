/**
 * Pestaña FIXTURE: genera el calendario todos contra todos y va diciendo
 * qué partido toca jugar.
 */
import { PantallaTorneo } from '@/components/comunes/PantallaTorneo';
import { ControlesFixture } from '@/components/fixture/ControlesFixture';
import { ProximoPartido } from '@/components/fixture/ProximoPartido';

export default function FixtureScreen() {
  return (
    <PantallaTorneo seccion="fix">
      <ControlesFixture />
      <ProximoPartido />
    </PantallaTorneo>
  );
}
