/**
 * Llave completa: una columna por ronda (Octavos → Cuartos → Semifinal →
 * Final → Campeón). En el teléfono se desliza de lado, una ronda a la vez.
 */
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { campeon, nombreRonda } from '@/torneo/eliminatoria';
import { useTorneo } from '@/torneo/TorneoContext';
import { useColores, useEstilos, type Colores, type Fuentes } from '@/theme/tema';

import { TarjetaCampeon } from './TarjetaCampeon';
import { TarjetaCruce } from './TarjetaCruce';
import { useTextos } from '@/idioma/idioma';

export function LlaveEliminatoria() {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const { torneo } = useTorneo();
  const tx = useTextos();
  const { width } = useWindowDimensions();
  const L = torneo.llave;

  if (!L) {
    return <Text style={estilos.vacio}>{tx.copa.vacio}</Text>;
  }

  // Ancho de cada columna: casi toda la pantalla en móvil, fija en pantallas grandes
  const anchoColumna = Math.min(280, width - 64);

  return (
    <ScrollView
      horizontal
      snapToInterval={anchoColumna + 18}
      decelerationRate="fast"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={estilos.rondas}>
      {L.rounds.map((cruces, r) => {
        const esFinal = cruces.length === 1;
        return (
          <View key={r} style={[estilos.ronda, { width: anchoColumna }]}>
            <Text style={[estilos.tituloRonda, esFinal && { color: colores.oro }]}>
              {nombreRonda(cruces.length)}
            </Text>
            {/* justifyContent: space-around centra cada cruce entre los dos que lo alimentan */}
            <View style={estilos.cruces}>
              {cruces.map((m, i) => (
                <TarjetaCruce key={i} cruce={m} ronda={r} indice={i} esFinal={esFinal} />
              ))}
            </View>
          </View>
        );
      })}

      <View style={[estilos.ronda, { width: anchoColumna }]}>
        <Text style={[estilos.tituloRonda, { color: colores.oro }]}>{tx.copa.campeon}</Text>
        <View style={estilos.cruces}>
          <TarjetaCampeon nombre={campeon(L)} />
        </View>
      </View>
    </ScrollView>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes) => StyleSheet.create({
  vacio: {
    padding: 40,
    textAlign: 'center',
    color: colores.apagado,
    fontFamily: fuentes.texto,
  },
  rondas: { gap: 18, paddingTop: 20, paddingBottom: 8 },
  ronda: { flexDirection: 'column' },
  tituloRonda: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 22,
    color: colores.cian,
    textTransform: fuentes.mayusculas,
    marginBottom: 10,
  },
  cruces: { flex: 1, justifyContent: 'space-around', gap: 14 },
});
