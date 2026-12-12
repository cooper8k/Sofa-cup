/**
 * Contenido de la pestaña Estadísticas: un control segmentado para elegir
 * Ranking · Jugador · Uno vs uno, y la vista elegida.
 *
 * Se calculan con los partidos registrados (fixture, anotados a mano y
 * eliminatoria).
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Opciones } from '@/components/ui/Opciones';
import { partidosStats } from '@/torneo/estadisticas';
import { useTorneo } from '@/torneo/TorneoContext';
import { useEstilos, type Colores, type Fuentes } from '@/theme/tema';

import { CaraACara } from './CaraACara';
import { FichaJugador } from './FichaJugador';
import { Vacio } from './piezas';
import { Ranking } from './Ranking';

type Vista = 'rank' | 'jug' | 'h2h';

export function Estadisticas() {
  const estilos = useEstilos(crearEstilos);
  const { torneo } = useTorneo();
  const [vista, setVista] = useState<Vista>('rank');
  const partidos = useMemo(() => partidosStats(torneo), [torneo]);
  const equipos = torneo.equipos;

  if (equipos.length < 2) {
    return (
      <Vacio texto="Agrega al menos 2 jugadores para ver estadísticas.">
        <Boton titulo="Ir a Jugadores" variante="fantasma" onPress={() => router.push('/jugadores')} />
      </Vacio>
    );
  }
  if (!partidos.length) {
    return (
      <Vacio texto="Todavía no hay partidos registrados. Juega el fixture, suma partidos en la Liga o en la Eliminatoria y aquí aparecen las estadísticas." />
    );
  }

  return (
    <View>
      <View style={estilos.segmentos}>
        <Opciones
          valor={vista}
          alCambiar={setVista}
          opciones={[
            { valor: 'rank', etiqueta: 'Ranking' },
            { valor: 'jug', etiqueta: 'Jugador' },
            { valor: 'h2h', etiqueta: 'Uno vs uno' },
          ]}
        />
      </View>

      {vista === 'rank' && <Ranking equipos={equipos} partidos={partidos} />}
      {vista === 'jug' && <FichaJugador equipos={equipos} partidos={partidos} />}
      {vista === 'h2h' && <CaraACara equipos={equipos} partidos={partidos} />}

      <Text style={estilos.nota}>
        Se cuentan {partidos.length} {partidos.length === 1 ? 'partido registrado' : 'partidos registrados'} (fixture, el
        que gana sigue, anotados a mano y eliminatoria).
      </Text>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes) => StyleSheet.create({
  segmentos: { marginBottom: 16 },
  nota: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 14, marginTop: 12 },
});
