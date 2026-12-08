/**
 * Una fila de la tabla de posiciones. Todas las celdas son editables:
 * nombre, club y estadísticas (por si quieres corregir algo a mano).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CampoNumero } from '@/components/ui/CampoNumero';
import { dg } from '@/torneo/tabla';
import type { Campo, Equipo } from '@/torneo/tipos';
import { useTorneo } from '@/torneo/TorneoContext';
import { enteroSeguro, formatoDG, MAX_CLUB, MAX_NOMBRE } from '@/torneo/utilidades';
import { colores, fuentes } from '@/theme/tema';

import { ANCHOS, colorPosicion } from './columnas';

/** Columnas numéricas editables, en orden (PTS va aparte, con otro estilo). */
const EDITABLES: Campo[] = ['pj', 'pg', 'pe', 'pp', 'gf', 'gc'];

type Props = {
  equipo: Equipo;
  posicion: number; // 1, 2, 3...
  total: number; // cantidad de equipos (para marcar el último)
  par: boolean; // filas alternadas
};

export function FilaEquipo({ equipo: e, posicion, total, par }: Props) {
  const { editarEquipo, eliminarEquipo } = useTorneo();
  const color = colorPosicion(posicion, total);
  const diferencia = dg(e);

  return (
    <View style={[estilos.fila, par && estilos.filaPar]}>
      {/* Posición con franja de color de zona */}
      <View style={[estilos.pos, { borderLeftColor: color ?? 'transparent' }]}>
        <Text style={[estilos.posTexto, color ? { color } : null]}>{posicion}</Text>
      </View>

      {/* Nombre y club */}
      <View style={{ width: ANCHOS.equipo }}>
        <CampoTexto
          valor={e.nombre}
          max={MAX_NOMBRE}
          etiqueta={`Nombre de ${e.nombre}`}
          alConfirmar={(v) => v.trim() && editarEquipo(e.id, 'nombre', v.trim())}
          estilo={estilos.nombre}
        />
        <CampoTexto
          valor={e.club}
          max={MAX_CLUB}
          marcador="+ club"
          etiqueta={`Club de ${e.nombre}`}
          alConfirmar={(v) => editarEquipo(e.id, 'club', v.trim())}
          estilo={estilos.club}
        />
      </View>

      {/* PJ PG PE PP GF GC */}
      {EDITABLES.map((c) => (
        <View key={c} style={estilos.celda}>
          <CampoNumero
            valor={e[c]}
            etiqueta={`${c.toUpperCase()} de ${e.nombre}`}
            alConfirmar={(t) => editarEquipo(e.id, c, enteroSeguro(t))}
          />
        </View>
      ))}

      {/* Diferencia de gol (calculada, no editable) */}
      <View style={[estilos.celda, { width: ANCHOS.dg }]}>
        <Text
          style={[
            estilos.grande,
            diferencia > 0 && { color: colores.lima },
            diferencia < 0 && { color: colores.magenta },
          ]}>
          {formatoDG(diferencia)}
        </Text>
      </View>

      {/* Puntos */}
      <View style={[estilos.celda, { width: ANCHOS.pts }]}>
        <CampoNumero
          valor={e.pts}
          etiqueta={`Puntos de ${e.nombre}`}
          alConfirmar={(t) => editarEquipo(e.id, 'pts', enteroSeguro(t))}
          estilo={estilos.pts}
        />
      </View>

      {/* Eliminar */}
      <Pressable
        onPress={() => eliminarEquipo(e.id)}
        accessibilityRole="button"
        accessibilityLabel={`Eliminar ${e.nombre}`}
        style={({ pressed }) => [estilos.borrar, pressed && { backgroundColor: '#ff2e8822' }]}>
        {({ pressed }) => (
          <Ionicons name="close" size={20} color={pressed ? colores.magenta : colores.apagado} />
        )}
      </Pressable>
    </View>
  );
}

/** Campo de texto que confirma al salir (como `CampoNumero`, pero libre). */
function CampoTexto({
  valor,
  max,
  etiqueta,
  marcador,
  alConfirmar,
  estilo,
}: {
  valor: string;
  max: number;
  etiqueta: string;
  marcador?: string;
  alConfirmar: (v: string) => void;
  estilo: object;
}) {
  const [texto, setTexto] = useState<string | null>(null); // null = no se está editando
  return (
    <TextInput
      value={texto ?? valor}
      onFocus={() => setTexto(valor)}
      onChangeText={setTexto}
      onBlur={() => {
        if (texto !== null && texto !== valor) alConfirmar(texto);
        setTexto(null);
      }}
      maxLength={max}
      placeholder={marcador}
      placeholderTextColor="#8796b866"
      autoCorrect={false}
      accessibilityLabel={etiqueta}
      style={estilo}
    />
  );
}

const estilos = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff0d',
  },
  filaPar: { backgroundColor: '#ffffff05' },
  pos: {
    width: ANCHOS.pos,
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  posTexto: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 22,
    color: colores.tinta,
  },
  nombre: {
    fontFamily: fuentes.condensada,
    fontSize: 17,
    color: colores.tinta,
    textTransform: 'uppercase',
    paddingVertical: 2,
    paddingHorizontal: 2,
  },
  club: {
    fontFamily: fuentes.textoSemi,
    fontSize: 13,
    color: colores.cian,
    paddingVertical: 0,
    paddingHorizontal: 2,
    height: 24,
  },
  celda: { width: ANCHOS.num, alignItems: 'center' },
  grande: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 21,
    color: colores.tinta,
  },
  pts: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 21,
    backgroundColor: '#c6ff3d1f',
    color: colores.lima,
  },
  borrar: { width: ANCHOS.borrar, height: 40, alignItems: 'center', justifyContent: 'center' },
});
