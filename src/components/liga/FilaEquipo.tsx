/**
 * Una fila de la tabla de posiciones. SOLO LECTURA:
 *  - las estadísticas cambian únicamente al sumar o deshacer partidos;
 *  - el nombre y el club se editan en la pestaña Jugadores.
 */
import { StyleSheet, Text, View } from 'react-native';

import { UltimosResultados } from '@/components/estadisticas/piezas';
import type { Resultado } from '@/torneo/estadisticas';
import { dg } from '@/torneo/tabla';
import type { Campo, Equipo } from '@/torneo/tipos';
import { formatoDG } from '@/torneo/utilidades';
import { alfa, useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

import { ANCHOS, colorPosicion } from './columnas';
import { useTextos } from '@/idioma/idioma';

/** Columnas numéricas en orden (DG y PTS van aparte, con otro estilo). */
const NUMEROS: Campo[] = ['pj', 'pg', 'pe', 'pp', 'gf', 'gc'];

type Props = {
  equipo: Equipo;
  /** Últimos resultados (hasta 5), del más antiguo al más nuevo. */
  forma: Resultado[];
  posicion: number; // 1, 2, 3...
  total: number; // cantidad de equipos (para marcar el último)
  par: boolean; // filas alternadas
};

export function FilaEquipo({ equipo: e, forma, posicion, total, par }: Props) {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const color = colorPosicion(posicion, total, colores);
  const diferencia = dg(e);
  const tx = useTextos();

  return (
    <View
      style={[estilos.fila, par && estilos.filaPar]}
      // Un lector de pantalla lee la fila completa de una vez
      accessible
      accessibilityLabel={
        tx.liga.fila(posicion, `${e.nombre}${e.club ? `, ${e.club}` : ''}`, e.pts, e.pj, formatoDG(diferencia)) +
        (forma.length ? `. ${tx.stats.ultimos(forma.map((r) => tx.stats.resultado[r]).join(', '))}` : '')
      }>
      {/* Posición con franja de color de zona */}
      <View style={[estilos.pos, { borderLeftColor: color ?? 'transparent' }]}>
        <Text style={[estilos.posTexto, color ? { color } : null]}>{posicion}</Text>
      </View>

      {/* Nombre y club */}
      <View style={estilos.equipo}>
        <Text style={estilos.nombre} numberOfLines={1}>
          {e.nombre}
        </Text>
        {e.club ? (
          <Text style={estilos.club} numberOfLines={1}>
            {e.club}
          </Text>
        ) : null}
      </View>

      {/* PJ PG PE PP GF GC */}
      {NUMEROS.map((c) => (
        <Text key={c} style={[estilos.celda, estilos.numero]}>
          {e[c]}
        </Text>
      ))}

      {/* Diferencia de gol */}
      <Text
        style={[
          estilos.celda,
          estilos.grande,
          { width: ANCHOS.dg },
          diferencia > 0 && { color: colores.lima },
          diferencia < 0 && { color: colores.magenta },
        ]}>
        {formatoDG(diferencia)}
      </Text>

      {/* Puntos, resaltados */}
      <View style={[estilos.celda, { width: ANCHOS.pts }]}>
        <Text style={[estilos.grande, estilos.pts]}>{e.pts}</Text>
      </View>

      {/* Últimos 5 resultados */}
      <View style={estilos.forma}>
        <UltimosResultados res={forma} compacto />
      </View>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: alfa(colores.contraste, '0d'),
  },
  filaPar: { backgroundColor: alfa(colores.contraste, '05') },
  pos: {
    width: ANCHOS.pos,
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'center',
    borderLeftWidth: 3,
  },
  equipo: { flex: 1, minWidth: ANCHOS.equipo, paddingRight: 4 },
  posTexto: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 17,
    color: colores.tinta,
    paddingRight: 3, // espacio para la cursiva simulada
  },
  nombre: {
    fontFamily: fuentes.condensada,
    fontSize: 15,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  club: { fontFamily: fuentes.textoSemi, fontSize: 11, color: colores.cian },
  forma: { width: ANCHOS.forma, alignItems: 'center' },
  celda: { width: ANCHOS.num, textAlign: 'center', alignItems: 'center' },
  numero: {
    fontFamily: fuentes.texto,
    fontSize: 14,
    color: colores.tinta,
    fontVariant: ['tabular-nums'],
  },
  grande: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 16,
    color: colores.tinta,
    paddingRight: 2,
  },
  pts: {
    minWidth: 34,
    borderRadius: forma.suave(6),
    overflow: 'hidden',
    textAlign: 'center',
    paddingVertical: 2,
    backgroundColor: alfa(colores.lima, '1f'),
    color: colores.lima,
  },
});
