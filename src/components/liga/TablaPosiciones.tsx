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
import { useTextos } from '@/idioma/idioma';

/** [texto, ancho, descripción para lectores de pantalla] */
/** Columnas: [clave del texto, ancho]. El rótulo y su descripción vienen del idioma. */
const COLUMNAS: [string, number][] = [
  ['pos', ANCHOS.pos],
  ['equipo', ANCHOS.equipo],
  ['pj', ANCHOS.num],
  ['pg', ANCHOS.num],
  ['pe', ANCHOS.num],
  ['pp', ANCHOS.num],
  ['gf', ANCHOS.num],
  ['gc', ANCHOS.num],
  ['dg', ANCHOS.dg],
  ['pts', ANCHOS.pts],
];

export function TablaPosiciones() {
  const estilos = useEstilos(crearEstilos);
  const lista = useTablaOrdenada();
  const tx = useTextos();

  return (
    <View style={estilos.marco}>
      <ScrollView horizontal showsHorizontalScrollIndicator keyboardShouldPersistTaps="handled">
        <View>
          {/* Cabecera de columnas */}
          <View style={estilos.cabecera}>
            {COLUMNAS.map(([clave, ancho]) => (
              <Text
                key={clave}
                accessibilityLabel={tx.liga.columnas[clave][1]}
                style={[estilos.th, { width: ancho }, clave === 'equipo' && { textAlign: 'left' }]}>
                {tx.liga.columnas[clave][0]}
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
          <Text style={estilos.vacio}>{tx.liga.sinJugadores}</Text>
          <Boton titulo={tx.liga.agregarJugadores} onPress={() => router.push('/jugadores')} />
        </View>
      )}
    </View>
  );
}

/** Explicación de los colores de zona. */
export function Leyenda() {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const tx = useTextos();
  const items: [string, string][] = [
    [colores.oro, tx.liga.lider],
    [colores.cian, tx.liga.puestos],
    [colores.magenta, tx.liga.ultimo],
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
        {tx.liga.orden}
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
