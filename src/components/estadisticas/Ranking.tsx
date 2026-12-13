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
import { useTextos } from '@/idioma/idioma';

/** [texto, ancho, descripción para lectores de pantalla] */
/** Ancho de cada columna; el rótulo y su descripción vienen del idioma (`stats.columnas`), en el mismo orden. */
const ANCHOS = [160, 46, 76, 74, 72, 76, 84, 84, 146];

type Fila = { e: Equipo; s: StatsJugador };

export function Ranking({ equipos, partidos }: { equipos: Equipo[]; partidos: PartidoStats[] }) {
  const estilos = useEstilos(crearEstilos);
  const tx = useTextos();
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
  const valla = conAlgo(mejor((s) => s.mejorValla), (s) => s.mejorValla);

  return (
    <View>
      <View style={estilos.kpis}>
        {goleador && (
          <Kpi rotulo={tx.stats.goleador} nombre={goleador.e.nombre} detalle={tx.stats.golesPorPartido(decimal(goleador.s.gfp))} />
        )}
        {defensa && (
          <Kpi
            rotulo={tx.stats.defensa}
            nombre={defensa.e.nombre}
            detalle={tx.stats.recibidosPorPartido(decimal(defensa.s.gcp))}
          />
        )}
        {racha && (
          <Kpi rotulo={tx.stats.mejorRacha} nombre={racha.e.nombre} detalle={tx.stats.victoriasSeguidas(racha.s.mejorRacha)} />
        )}
        {invicta && (
          <Kpi
            rotulo={tx.stats.mayorInvicto}
            nombre={invicta.e.nombre}
            detalle={tx.stats.seguidosSinPerder(invicta.s.mejorInvicta)}
          />
        )}
        {valla && (
          <Kpi
            rotulo={tx.stats.masVallas}
            nombre={valla.e.nombre}
            detalle={tx.stats.sinRecibir(valla.s.mejorValla)}
          />
        )}
      </View>

      <View style={estilos.marco}>
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            <View style={estilos.cabecera}>
              {tx.stats.columnas.map(([t, desc], i) => (
                <Text
                  key={i}
                  accessibilityLabel={desc}
                  style={[estilos.th, { width: ANCHOS[i] }, i === 0 && estilos.izquierda]}>
                  {t}
                </Text>
              ))}
            </View>

            {filas.map(({ e, s }, i) => (
              <View key={e.id} style={[estilos.fila, i % 2 === 1 && estilos.filaPar]}>
                <View style={[estilos.celdaJugador, { width: ANCHOS[0] }]}>
                  <Text style={estilos.nombre} numberOfLines={1}>
                    {e.nombre}
                  </Text>
                  {e.club ? (
                    <Text style={estilos.club} numberOfLines={1}>
                      {e.club}
                    </Text>
                  ) : null}
                </View>
                <Text style={[estilos.numero, { width: ANCHOS[1] }]}>{s.pj}</Text>
                <Text style={[estilos.numero, { width: ANCHOS[2] }]}>{`${s.g}-${s.e}-${s.p}`}</Text>
                <View style={[estilos.celda, { width: ANCHOS[3] }]}>
                  <BarraPorcentaje valor={s.pv} />
                  <Text style={estilos.numero}>{porcentaje(s.pv)}</Text>
                </View>
                <Text style={[estilos.numero, { width: ANCHOS[4] }]}>{decimal(s.gfp)}</Text>
                <Text style={[estilos.numero, { width: ANCHOS[5] }]}>{decimal(s.gcp)}</Text>
                <Text style={[estilos.numero, { width: ANCHOS[6] }]}>{s.rachaInvicta || '—'}</Text>
                <Text style={[estilos.numero, { width: ANCHOS[7] }]}>{s.vallaActual || '—'}</Text>
                <View style={[estilos.celda, { width: ANCHOS[8] }]}>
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
