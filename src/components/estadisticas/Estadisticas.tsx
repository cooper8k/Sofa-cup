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
import { useTextos } from '@/idioma/idioma';

type Vista = 'rank' | 'jug' | 'h2h';

export function Estadisticas() {
  const estilos = useEstilos(crearEstilos);
  const { torneo } = useTorneo();
  const tx = useTextos();
  const [vista, setVista] = useState<Vista>('rank');
  const partidos = useMemo(() => partidosStats(torneo), [torneo]);
  const equipos = torneo.equipos;

  if (equipos.length < 2) {
    return (
      <Vacio texto={tx.stats.minimo}>
        <Boton titulo={tx.stats.irJugadores} variante="fantasma" onPress={() => router.push('/jugadores')} />
      </Vacio>
    );
  }
  if (!partidos.length) {
    return (
      <Vacio texto={tx.stats.sinPartidos} />
    );
  }

  return (
    <View>
      <View style={estilos.segmentos}>
        <Opciones
          valor={vista}
          alCambiar={setVista}
          opciones={[
            { valor: 'rank', etiqueta: tx.stats.ranking },
            { valor: 'jug', etiqueta: tx.stats.jugador },
            { valor: 'h2h', etiqueta: tx.stats.unoVsUno },
          ]}
        />
      </View>

      {vista === 'rank' && <Ranking equipos={equipos} partidos={partidos} />}
      {vista === 'jug' && <FichaJugador equipos={equipos} partidos={partidos} />}
      {vista === 'h2h' && <CaraACara equipos={equipos} partidos={partidos} />}

      <Text style={estilos.nota}>
        {tx.stats.seCuentan(partidos.length)}
      </Text>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes) => StyleSheet.create({
  segmentos: { marginBottom: 16 },
  nota: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 14, marginTop: 12 },
});
