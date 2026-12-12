/**
 * Una fila de la tabla de posiciones. SOLO LECTURA:
 *  - las estadísticas cambian únicamente al sumar o deshacer partidos;
 *  - el nombre y el club se editan en la pestaña Jugadores.
 */
import { StyleSheet, Text, View } from 'react-native';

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
  posicion: number; // 1, 2, 3...
  total: number; // cantidad de equipos (para marcar el último)
  par: boolean; // filas alternadas
};

export function FilaEquipo({ equipo: e, posicion, total, par }: Props) {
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
      accessibilityLabel={tx.liga.fila(posicion, `${e.nombre}${e.club ? `, ${e.club}` : ''}`, e.pts, e.pj, formatoDG(diferencia))}>
      {/* Posición con franja de color de zona */}
      <View style={[estilos.pos, { borderLeftColor: color ?? 'transparent' }]}>
        <Text style={[estilos.posTexto, color ? { color } : null]}>{posicion}</Text>
      </View>

      {/* Nombre y club */}
      <View style={{ width: ANCHOS.equipo, paddingRight: 6 }}>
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
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: alfa(colores.contraste, '0d'),
  },
  filaPar: { backgroundColor: alfa(colores.contraste, '05') },
  pos: {
    width: ANCHOS.pos,
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  posTexto: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 22,
    color: colores.tinta,
    paddingRight: 4, // espacio para la cursiva simulada
  },
  nombre: {
    fontFamily: fuentes.condensada,
    fontSize: 17,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  club: { fontFamily: fuentes.textoSemi, fontSize: 13, color: colores.cian },
  celda: { width: ANCHOS.num, textAlign: 'center', alignItems: 'center' },
  numero: {
    fontFamily: fuentes.texto,
    fontSize: 16,
    color: colores.tinta,
    fontVariant: ['tabular-nums'],
  },
  grande: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 21,
    color: colores.tinta,
    paddingRight: 4,
  },
  pts: {
    minWidth: 44,
    borderRadius: forma.suave(6),
    overflow: 'hidden',
    textAlign: 'center',
    paddingVertical: 4,
    backgroundColor: alfa(colores.lima, '1f'),
    color: colores.lima,
  },
});
