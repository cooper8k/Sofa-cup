/**
 * Tarjeta de un jugador en la pestaña Jugadores.
 *
 *  [J]  NOMBRE (editable)                      [🗑]
 *       Club (editable)
 *       3° lugar · 7 pts · 4 PJ
 *
 * Nombre y club se guardan al salir del campo. Si el nombre queda vacío o
 * repetido, se avisa y vuelve al valor anterior.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CampoTexto } from '@/components/ui/CampoTexto';
import type { Equipo } from '@/torneo/tipos';
import { useTorneo } from '@/torneo/TorneoContext';
import { MAX_CLUB, MAX_NOMBRE } from '@/torneo/utilidades';
import { alfa, useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';
import { useTextos } from '@/idioma/idioma';

type Props = {
  equipo: Equipo;
  /** Puesto actual en la tabla (1, 2, 3...). */
  posicion: number;
  alPedirBorrado: () => void;
};

export function FilaJugador({ equipo: e, posicion, alPedirBorrado }: Props) {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const { editarEquipo } = useTorneo();
  const tx = useTextos();
  const inicial = e.nombre.trim().charAt(0).toUpperCase() || '?';

  return (
    <View style={estilos.tarjeta}>
      {/* Inicial del jugador */}
      <View style={estilos.avatar}>
        <Text style={estilos.avatarTexto}>{inicial}</Text>
      </View>

      <View style={estilos.datos}>
        <View style={estilos.filaCampo}>
          <CampoTexto
            valor={e.nombre}
            max={MAX_NOMBRE}
            etiqueta={tx.jugadores.nombreDe(e.nombre)}
            alConfirmar={(v) => editarEquipo(e.id, 'nombre', v)}
            estilo={estilos.nombre}
          />
          <Ionicons name="pencil" size={14} color={colores.apagado} />
        </View>
        <View style={estilos.filaCampo}>
          <CampoTexto
            valor={e.club}
            max={MAX_CLUB}
            marcador={tx.jugadores.agregarClub}
            etiqueta={tx.jugadores.clubDe(e.nombre)}
            alConfirmar={(v) => editarEquipo(e.id, 'club', v)}
            estilo={estilos.club}
          />
          <Ionicons name="shield-outline" size={14} color={colores.apagado} />
        </View>
        <Text style={estilos.resumen}>
          {tx.jugadores.resumen(posicion, e.pts, e.pj, e.pg, e.pe, e.pp)}
        </Text>
      </View>

      <Pressable
        onPress={alPedirBorrado}
        accessibilityRole="button"
        accessibilityLabel={tx.jugadores.eliminarA(e.nombre)}
        style={estilos.borrar}>
        {({ pressed }) => (
          <Ionicons name="trash-outline" size={20} color={pressed ? colores.magenta : colores.apagado} />
        )}
      </Pressable>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingLeft: 12,
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    ...forma.esquinas(12),
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: alfa(colores.lima, '1f'),
    borderWidth: 1,
    borderColor: alfa(colores.lima, '55'),
  },
  avatarTexto: {
    fontFamily: fuentes.condensadaNegra,
    fontSize: 22,
    color: colores.lima,
  },
  datos: { flex: 1 },
  filaCampo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nombre: {
    flex: 1,
    fontFamily: fuentes.condensada,
    fontSize: 19,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
    paddingVertical: 2,
    paddingHorizontal: 0,
  },
  club: {
    flex: 1,
    fontFamily: fuentes.textoSemi,
    fontSize: 14,
    color: colores.cian,
    paddingVertical: 0,
    paddingHorizontal: 0,
    minHeight: 24,
  },
  resumen: { fontFamily: fuentes.texto, fontSize: 13, color: colores.apagado, marginTop: 2 },
  borrar: { width: 52, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
});
