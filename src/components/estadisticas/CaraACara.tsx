/**
 * Uno vs uno: se eligen dos jugadores y se ve cuántas veces ganó cada uno,
 * los empates, una barra de dominio, los goles y el historial de partidos
 * entre ellos (el más reciente primero, de 10 en 10).
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Rotulo } from '@/components/ui/Opciones';
import { Selector } from '@/components/ui/Selector';
import { caraACara, decimal, type PartidoStats } from '@/torneo/estadisticas';
import type { Equipo } from '@/torneo/tipos';
import { alfa, useEstilos, type Colores, type Forma, type Fuentes } from '@/theme/tema';

import { Historial } from './Historial';
import { Datos, Vacio } from './piezas';

export function CaraACara({ equipos, partidos }: { equipos: Equipo[]; partidos: PartidoStats[] }) {
  const estilos = useEstilos(crearEstilos);
  const [elegidoA, setA] = useState<string | null>(null);
  const [elegidoB, setB] = useState<string | null>(null);

  // Valores válidos aunque se borre un jugador: A el primero, B otro distinto
  const idA = equipos.some((e) => e.id === elegidoA) ? elegidoA! : equipos[0].id;
  const idB =
    elegidoB !== idA && equipos.some((e) => e.id === elegidoB)
      ? elegidoB!
      : equipos.find((e) => e.id !== idA)!.id;

  const nombre = (id: string) => equipos.find((e) => e.id === id)?.nombre ?? '(eliminado)';
  const opciones = (excluir: string) =>
    equipos
      .filter((e) => e.id !== excluir)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
      .map((e) => ({ valor: e.id, etiqueta: e.nombre }));

  const h = caraACara(idA, idB, partidos);
  const n = h.entre.length;
  const nA = nombre(idA);
  const nB = nombre(idB);

  return (
    <View>
      <View style={estilos.selectores}>
        <View style={estilos.selector}>
          <Rotulo texto="Jugador 1" />
          <Selector etiqueta="Jugador 1" marcador="Elige" opciones={opciones(idB)} valor={idA} alCambiar={setA} />
        </View>
        <Text style={estilos.vs}>VS</Text>
        <View style={estilos.selector}>
          <Rotulo texto="Jugador 2" />
          <Selector etiqueta="Jugador 2" marcador="Elige" opciones={opciones(idA)} valor={idB} alCambiar={setB} />
        </View>
      </View>

      {n === 0 ? (
        <Vacio texto={`${nA} y ${nB} todavía no se enfrentan.`} />
      ) : (
        <View style={estilos.panel}>
          <View style={estilos.marcador} accessible accessibilityLabel={`${nA} ${h.ganaA} victorias, ${h.empates} empates, ${nB} ${h.ganaB} victorias`}>
            <View style={estilos.lado}>
              <Text style={[estilos.cifra, estilos.cifraA]}>{h.ganaA}</Text>
              <Text style={estilos.quien} numberOfLines={2}>{nA}</Text>
            </View>
            <View style={estilos.lado}>
              <Text style={[estilos.cifra, estilos.cifraEmpate]}>{h.empates}</Text>
              <Text style={estilos.quien}>Empates</Text>
            </View>
            <View style={estilos.lado}>
              <Text style={[estilos.cifra, estilos.cifraB]}>{h.ganaB}</Text>
              <Text style={estilos.quien} numberOfLines={2}>{nB}</Text>
            </View>
          </View>

          {/* Barra de dominio: victorias de A · empates · victorias de B */}
          <View style={estilos.barra} importantForAccessibility="no-hide-descendants">
            <View style={[estilos.tramoA, { flex: h.ganaA }]} />
            <View style={[estilos.tramoEmpate, { flex: h.empates }]} />
            <View style={[estilos.tramoB, { flex: h.ganaB }]} />
          </View>

          <Datos
            filas={[
              ['Partidos entre ellos', String(n)],
              // Un jugador por línea: "J1: 3" / "J2: 2"
              ['Goles', `${nA}: ${h.golesA}\n${nB}: ${h.golesB}`],
              ['Promedio de goles por partido', `${nA}: ${decimal(h.golesA / n)}\n${nB}: ${decimal(h.golesB / n)}`],
              ['Goles por partido (total)', decimal((h.golesA + h.golesB) / n)],
              ['Mayor goleada', h.mayor ? `${nombre(h.mayor.ganador)} ${h.mayor.yo}-${h.mayor.el}` : 'Solo empates'],
              ['Dominio', h.ganaA > h.ganaB ? `${nA} manda` : h.ganaB > h.ganaA ? `${nB} manda` : 'Parejos'],
            ]}
          />

          {/* key: al cambiar de jugadores, vuelve a mostrar solo los primeros 10 */}
          <Historial key={`${idA}-${idB}`} partidos={h.entre} nombre={nombre} />

        </View>
      )}
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  selectores: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', gap: 12, marginBottom: 16 },
  selector: { flexGrow: 1, flexBasis: 140, maxWidth: 320 },
  vs: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 20,
    color: colores.lima,
    paddingBottom: 12,
    paddingRight: 4,
  },
  panel: {
    padding: 16,
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    ...forma.esquinas(16),
  },
  marcador: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  lado: { flex: 1, alignItems: 'center', gap: 2 },
  cifra: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 48,
    lineHeight: 52,
    fontVariant: ['tabular-nums'],
    paddingRight: 4,
  },
  cifraA: { color: colores.lima },
  cifraB: { color: colores.cian },
  cifraEmpate: { color: colores.apagado, fontSize: 30, lineHeight: 36 },
  quien: { fontFamily: fuentes.textoSemi, fontSize: 14, color: colores.tinta, textAlign: 'center' },
  barra: {
    flexDirection: 'row',
    height: 10,
    marginTop: 14,
    marginBottom: 4,
    overflow: 'hidden',
    borderRadius: forma.suave(4),
    backgroundColor: alfa(colores.contraste, '14'),
  },
  tramoA: { backgroundColor: colores.lima },
  tramoEmpate: { backgroundColor: alfa(colores.contraste, '40') },
  tramoB: { backgroundColor: colores.cian },
});
