/**
 * Tabla de posiciones completa: cabecera de columnas + una fila por equipo,
 * ordenada automáticamente. Es de SOLO LECTURA: se llena con los partidos.
 * En el teléfono se desliza de lado.
 */
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { useTablaOrdenada } from '@/torneo/TorneoContext';
import { useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

import { ANCHOS } from './columnas';
import { FilaEquipo } from './FilaEquipo';

/** [texto, ancho, descripción para lectores de pantalla] */
const COLUMNAS: [string, number, string][] = [
  ['POS', ANCHOS.pos, 'Posición'],
  ['EQUIPO', ANCHOS.equipo, 'Equipo'],
  ['PJ', ANCHOS.num, 'Partidos jugados'],
  ['PG', ANCHOS.num, 'Ganados'],
  ['PE', ANCHOS.num, 'Empatados'],
  ['PP', ANCHOS.num, 'Perdidos'],
  ['GF', ANCHOS.num, 'Goles a favor'],
  ['GC', ANCHOS.num, 'Goles en contra'],
  ['DG', ANCHOS.dg, 'Diferencia de goles'],
  ['PTS', ANCHOS.pts, 'Puntos'],
];

export function TablaPosiciones() {
  const estilos = useEstilos(crearEstilos);
  const lista = useTablaOrdenada();

  return (
    <View style={estilos.marco}>
      <ScrollView horizontal showsHorizontalScrollIndicator keyboardShouldPersistTaps="handled">
        <View>
          {/* Cabecera de columnas */}
          <View style={estilos.cabecera}>
            {COLUMNAS.map(([t, ancho, desc], i) => (
              <Text
                key={i}
                accessibilityLabel={desc}
                style={[estilos.th, { width: ancho }, t === 'EQUIPO' && { textAlign: 'left' }]}>
                {t}
              </Text>
            ))}
          </View>

          {/* Filas */}
          {lista.map((e, i) => (
            <FilaEquipo key={e.id} equipo={e} posicion={i + 1} total={lista.length} par={i % 2 === 1} />
          ))}
        </View>
      </ScrollView>

      {/* Sin jugadores: lleva a la pestaña donde se agregan */}
      {lista.length === 0 && (
        <View style={estilos.vacioCaja}>
          <Text style={estilos.vacio}>Aún no hay jugadores en este torneo.</Text>
          <Boton titulo="Agregar jugadores" onPress={() => router.push('/jugadores')} />
        </View>
      )}
    </View>
  );
}

/** Explicación de los colores de zona. */
export function Leyenda() {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const items: [string, string][] = [
    [colores.oro, 'Líder'],
    [colores.cian, 'Puestos 2 a 4'],
    [colores.magenta, 'Último lugar'],
  ];
  return (
    <View>
      <View style={estilos.leyenda}>
        {items.map(([color, texto]) => (
          <View key={texto} style={estilos.itemLeyenda}>
            <View style={[estilos.cuadro, { backgroundColor: color }]} />
            <Text style={estilos.nota}>{texto}</Text>
          </View>
        ))}
      </View>
      <Text style={estilos.nota}>
        Orden: puntos, luego diferencia de goles, luego goles a favor y, si sigue el empate, por
        nombre.
      </Text>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  marco: {
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    ...forma.esquinas(16),
    overflow: 'hidden',
  },
  cabecera: {
    flexDirection: 'row',
    backgroundColor: colores.panel1,
    borderBottomWidth: 1,
    borderBottomColor: colores.linea,
  },
  th: {
    fontFamily: fuentes.condensada,
    fontSize: 14,
    letterSpacing: 1,
    color: colores.apagado,
    textAlign: 'center',
    paddingVertical: 14,
  },
  vacioCaja: { alignItems: 'center', gap: 14, paddingVertical: 32, paddingHorizontal: 20 },
  vacio: {
    textAlign: 'center',
    color: colores.apagado,
    fontFamily: fuentes.texto,
  },
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 10 },
  itemLeyenda: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cuadro: { width: 10, height: 10, borderRadius: forma.suave(2), transform: [{ skewX: fuentes.inclinado ? '-12deg' : '0deg' }] },
  nota: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 14, marginTop: 4 },
});
