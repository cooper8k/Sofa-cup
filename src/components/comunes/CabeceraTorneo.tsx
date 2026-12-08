/**
 * Cabecera que se ve arriba de las tres pestañas:
 *  - etiqueta "CLASIFICACIÓN"
 *  - nombre del torneo (editable)
 *  - formulario para agregar jugador/equipo + club
 */
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { useTorneo } from '@/torneo/TorneoContext';
import { MAX_CLUB, MAX_NOMBRE, MAX_TITULO } from '@/torneo/utilidades';
import { colores, fuentes } from '@/theme/tema';

export function CabeceraTorneo() {
  const { torneo, cambiarTitulo, agregarEquipo } = useTorneo();
  const [nombre, setNombre] = useState('');
  const [club, setClub] = useState('');

  const agregar = () => {
    if (agregarEquipo(nombre, club)) {
      setNombre('');
      setClub('');
    }
  };

  return (
    <View style={estilos.cabecera}>
      {/* Etiqueta inclinada */}
      <View style={estilos.tag}>
        <Text style={estilos.tagTexto}>CLASIFICACIÓN</Text>
      </View>

      <TextInput
        value={torneo.titulo}
        onChangeText={cambiarTitulo}
        maxLength={MAX_TITULO}
        accessibilityLabel="Nombre del torneo"
        style={estilos.titulo}
      />
      <Text style={estilos.sub}>
        Agrega a los jugadores, arma el fixture y anota los marcadores: la tabla se calcula sola.
      </Text>

      {/* Agregar jugador */}
      <View style={estilos.agregar}>
        <TextInput
          value={nombre}
          onChangeText={setNombre}
          placeholder="Jugador o equipo"
          placeholderTextColor={colores.apagado}
          maxLength={MAX_NOMBRE}
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={agregar}
          accessibilityLabel="Jugador o equipo"
          style={[estilos.campo, { flexGrow: 2 }]}
        />
        <TextInput
          value={club}
          onChangeText={setClub}
          placeholder="Club (opcional)"
          placeholderTextColor={colores.apagado}
          maxLength={MAX_CLUB}
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={agregar}
          accessibilityLabel="Club con el que juega"
          style={estilos.campo}
        />
        <Boton titulo="+ Agregar" onPress={agregar} estilo={estilos.botonAgregar} />
      </View>

      {/* Línea degradada inferior (aproximada con dos tramos) */}
      <View style={estilos.linea}>
        <View style={[estilos.tramo, { backgroundColor: colores.lima }]} />
        <View style={[estilos.tramo, { backgroundColor: colores.cian, opacity: 0.6 }]} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecera: { paddingTop: 12, paddingBottom: 18, gap: 6 },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: colores.lima,
    paddingHorizontal: 12,
    paddingVertical: 2,
    transform: [{ skewX: '-12deg' }],
  },
  tagTexto: {
    fontFamily: fuentes.condensada,
    fontSize: 13,
    letterSpacing: 1,
    color: colores.textoSobreAcento,
  },
  titulo: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 38,
    color: colores.tinta,
    textTransform: 'uppercase',
    paddingVertical: 2,
    textShadowColor: '#21e6ff40',
    textShadowRadius: 18,
  },
  sub: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 15 },
  agregar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  campo: {
    flexGrow: 1,
    flexBasis: 140,
    height: 48,
    borderWidth: 1,
    borderColor: colores.linea,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: fuentes.texto,
    backgroundColor: colores.panel1,
    color: colores.tinta,
    borderTopLeftRadius: 10,
  },
  botonAgregar: { height: 48, flexGrow: 1 },
  linea: { flexDirection: 'row', height: 2, marginTop: 14 },
  tramo: { flex: 1 },
});
