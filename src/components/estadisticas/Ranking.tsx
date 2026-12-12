/**
 * Ranking de jugadores: destacados (goleador, defensa, rachas y vallas
 * invictas; solo aparecen si alguien los tiene) y una tabla con el
 * rendimiento de cada uno, ordenada por % de victorias. En el teléfono la tabla se desliza de lado.
 */
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { decimal, porcentaje, ranking, type PartidoStats, type StatsJugador } from '@/torneo/estadisticas';
import type { Equipo } from '@/torneo/tipos';
import { alfa, useEstilos, type Colores, type Forma, type Fuentes } from '@/theme/tema';

import { BarraPorcentaje, Kpi, UltimosResultados } from './piezas';

/** [texto, ancho, descripción para lectores de pantalla] */
const COLUMNAS: [string, number, string][] = [
  ['JUGADOR', 160, 'Jugador'],
  ['PJ', 46, 'Partidos jugados'],
  ['G-E-P', 76, 'Ganados, empatados y perdidos'],
  ['% VICT.', 74, 'Porcentaje de victorias'],
  ['GOLES/P', 72, 'Goles por partido'],
  ['RECIBE/P', 76, 'Goles recibidos por partido'],
  ['INVICTO', 74, 'Invicto actual: partidos seguidos sin perder'],
  ['VALLA INV.', 84, 'Vallas invictas: partidos sin recibir goles'],
  ['ÚLTIMOS 5', 146, 'Últimos cinco resultados'],
];

type Fila = { e: Equipo; s: StatsJugador };

export function Ranking({ equipos, partidos }: { equipos: Equipo[]; partidos: PartidoStats[] }) {
  const estilos = useEstilos(crearEstilos);
  const filas = ranking(equipos, partidos);

  /** El mejor según `valor` (o el menor, si `menor`). */
  const mejor = (valor: (s: StatsJugador) => number, menor = false): Fila | undefined =>
    [...filas].sort((x, y) => (menor ? valor(x.s) - valor(y.s) : valor(y.s) - valor(x.s)))[0];

  const goleador = mejor((s) => s.gfp);
  const defensa = mejor((s) => s.gcp, true);
  // Estos tres solo se muestran si el mejor tiene al menos uno
  const conAlgo = (f: Fila | undefined, valor: (s: StatsJugador) => number) => (f && valor(f.s) > 0 ? f : undefined);
  const racha = conAlgo(mejor((s) => s.mejorRacha), (s) => s.mejorRacha);
  const invicta = conAlgo(mejor((s) => s.mejorInvicta), (s) => s.mejorInvicta);
  const valla = conAlgo(mejor((s) => s.cs), (s) => s.cs);
  const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

  return (
    <View>
      <View style={estilos.kpis}>
        {goleador && (
          <Kpi rotulo="Más goleador" nombre={goleador.e.nombre} detalle={`${decimal(goleador.s.gfp)} goles por partido`} />
        )}
        {defensa && (
          <Kpi
            rotulo="Mejor defensa"
            nombre={defensa.e.nombre}
            detalle={`${decimal(defensa.s.gcp)} goles recibidos por partido`}
          />
        )}
        {racha && (
          <Kpi rotulo="Mejor racha" nombre={racha.e.nombre} detalle={plural(racha.s.mejorRacha, 'victoria seguida', 'victorias seguidas')} />
        )}
        {invicta && (
          <Kpi
            rotulo="Mayor invicto"
            nombre={invicta.e.nombre}
            detalle={plural(invicta.s.mejorInvicta, 'partido seguido sin perder', 'partidos seguidos sin perder')}
          />
        )}
        {valla && (
          <Kpi
            rotulo="Más vallas invictas"
            nombre={valla.e.nombre}
            detalle={plural(valla.s.cs, 'partido sin recibir goles', 'partidos sin recibir goles')}
          />
        )}
      </View>

      <View style={estilos.marco}>
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            <View style={estilos.cabecera}>
              {COLUMNAS.map(([t, ancho, desc], i) => (
                <Text
                  key={t}
                  accessibilityLabel={desc}
                  style={[estilos.th, { width: ancho }, i === 0 && estilos.izquierda]}>
                  {t}
                </Text>
              ))}
            </View>

            {filas.map(({ e, s }, i) => (
              <View key={e.id} style={[estilos.fila, i % 2 === 1 && estilos.filaPar]}>
                <View style={[estilos.celdaJugador, { width: COLUMNAS[0][1] }]}>
                  <Text style={estilos.nombre} numberOfLines={1}>
                    {e.nombre}
                  </Text>
                  {e.club ? (
                    <Text style={estilos.club} numberOfLines={1}>
                      {e.club}
                    </Text>
                  ) : null}
                </View>
                <Text style={[estilos.numero, { width: COLUMNAS[1][1] }]}>{s.pj}</Text>
                <Text style={[estilos.numero, { width: COLUMNAS[2][1] }]}>{`${s.g}-${s.e}-${s.p}`}</Text>
                <View style={[estilos.celda, { width: COLUMNAS[3][1] }]}>
                  <BarraPorcentaje valor={s.pv} />
                  <Text style={estilos.numero}>{porcentaje(s.pv)}</Text>
                </View>
                <Text style={[estilos.numero, { width: COLUMNAS[4][1] }]}>{decimal(s.gfp)}</Text>
                <Text style={[estilos.numero, { width: COLUMNAS[5][1] }]}>{decimal(s.gcp)}</Text>
                <Text style={[estilos.numero, { width: COLUMNAS[6][1] }]}>{s.rachaInvicta || '—'}</Text>
                <Text style={[estilos.numero, { width: COLUMNAS[7][1] }]}>{s.cs}</Text>
                <View style={[estilos.celda, { width: COLUMNAS[8][1] }]}>
                  <UltimosResultados res={s.res} />
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 14 },
  marco: {
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    overflow: 'hidden',
    ...forma.esquinas(16),
  },
  cabecera: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colores.linea,
  },
  th: {
    fontFamily: fuentes.condensada,
    fontSize: 13,
    letterSpacing: 1,
    color: colores.apagado,
    textAlign: 'center',
    paddingVertical: 14,
  },
  izquierda: { textAlign: 'left', paddingLeft: 14 },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: alfa(colores.contraste, '0d'),
  },
  filaPar: { backgroundColor: alfa(colores.contraste, '05') },
  celdaJugador: { paddingLeft: 14, paddingRight: 6 },
  nombre: {
    fontFamily: fuentes.condensada,
    fontSize: 17,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  club: { fontFamily: fuentes.textoSemi, fontSize: 12, color: colores.cian },
  celda: { alignItems: 'center' },
  numero: {
    textAlign: 'center',
    fontFamily: fuentes.texto,
    fontSize: 16,
    color: colores.tinta,
    fontVariant: ['tabular-nums'],
  },
});
